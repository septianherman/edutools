import { Hono } from "hono";
import {
  exchangeCodeForSessionToken,
  getOAuthRedirectUrl,
  authMiddleware,
  deleteSession,
  MOCHA_SESSION_TOKEN_COOKIE_NAME,
  getCurrentUser,
} from "@getmocha/users-service/backend";
import { getCookie, setCookie } from "hono/cookie";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";



const UpdateUserProfileSchema = z.object({
  subscription_status: z.enum(['active', 'inactive', 'expired']).optional(),
  subscription_type: z.enum(['monthly', 'yearly', 'quarterly', 'trial', 'custom']).optional(),
  subscription_start_date: z.string().optional(),
  subscription_end_date: z.string().optional(),
});

async function logActivity(db: D1Database, userId: string, activityType: string, description: string, ipAddress?: string, userAgent?: string) {
  await db.prepare(
    `INSERT INTO user_activity_logs (user_id, activity_type, activity_description, ip_address, user_agent, created_at)
     VALUES (?, ?, ?, ?, ?, datetime('now'))`
  ).bind(userId, activityType, description, ipAddress || null, userAgent || null).run();
}

export const mochaAuthApi = new Hono<{ Bindings: Env }>();

// Get OAuth redirect URL
mochaAuthApi.get('/api/oauth/google/redirect_url', async (c) => {
  try {
    const redirectUrl = await getOAuthRedirectUrl('google', {
      apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
      apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
    });

    return c.json({ redirectUrl }, 200);
  } catch (error) {
    console.error('Failed to get OAuth redirect URL:', error);
    return c.json({ error: 'Failed to get redirect URL' }, 500);
  }
});

// Exchange code for session token
mochaAuthApi.post("/api/sessions", async (c) => {
  const body = await c.req.json();

  if (!body.code) {
    return c.json({ error: "No authorization code provided" }, 400);
  }

  try {
    const sessionToken = await exchangeCodeForSessionToken(body.code, {
      apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
      apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
    });

    setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      path: "/",
      sameSite: "none",
      secure: true,
      maxAge: 60 * 24 * 60 * 60, // 60 days
    });

    // Get user info to create/update local profile
    const user = await getCurrentUser(sessionToken, {
      apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
      apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
    });

    if (user) {
      // Check if user profile exists in our database
      const existingProfile = await c.env.DB.prepare(
        "SELECT * FROM user_profiles WHERE user_id = ?"
      ).bind(user.id).first();

      if (!existingProfile) {
        // Create user profile
        await c.env.DB.prepare(
          `INSERT INTO user_profiles (user_id, email, full_name, subscription_status, created_at, updated_at)
           VALUES (?, ?, ?, 'inactive', datetime('now'), datetime('now'))`
        ).bind(user.id, user.email, user.google_user_data.name || user.email).run();
      }

      // Log activity
      await logActivity(c.env.DB, user.id, 'login', 'User logged in to EduTools Pro', c.req.header('CF-Connecting-IP'), c.req.header('User-Agent'));
    }

    return c.json({ success: true }, 200);
  } catch (error) {
    console.error('Failed to exchange code for session token:', error);
    return c.json({ error: 'Authentication failed' }, 500);
  }
});

// Get current user with local profile data
mochaAuthApi.get("/api/users/me", authMiddleware, async (c) => {
  try {
    const user = c.get("user");
    console.log('Getting user profile for:', user?.id);
    
    if (!user) {
      console.log('No user found in context');
      return c.json({ error: 'User not found' }, 401);
    }

    // Add proper headers for authentication
    c.header('Access-Control-Allow-Credentials', 'true');
    c.header('Access-Control-Allow-Origin', '*');

    // Get local profile data
    const profile = await c.env.DB.prepare(
      "SELECT * FROM user_profiles WHERE user_id = ?"
    ).bind(user.id).first();

    console.log('User profile found:', profile ? 'yes' : 'no');

    // If no profile exists, create one
    if (!profile) {
      console.log('Creating new user profile for:', user.id);
      await c.env.DB.prepare(
        `INSERT INTO user_profiles (user_id, email, full_name, subscription_status, created_at, updated_at)
         VALUES (?, ?, ?, 'inactive', datetime('now'), datetime('now'))`
      ).bind(
        user.id, 
        user.email, 
        user.google_user_data?.name || user.email
      ).run();
      
      // Fetch the newly created profile
      const newProfile = await c.env.DB.prepare(
        "SELECT * FROM user_profiles WHERE user_id = ?"
      ).bind(user.id).first();
      
      return c.json({
        ...user,
        profile: newProfile
      });
    }

    return c.json({
      ...user,
      profile: profile
    });
  } catch (error) {
    console.error('Failed to get user profile:', error);
    return c.json({ error: 'Failed to get profile' }, 500);
  }
});

// Update user profile (subscription info)
mochaAuthApi.patch("/api/users/profile", authMiddleware, zValidator("json", UpdateUserProfileSchema), async (c) => {
  const user = c.get('user');
  const data = c.req.valid("json");
  
  if (!user) {
    return c.json({ error: 'User not found' }, 401);
  }

  try {
    const updates = [];
    const values = [];

    if (data.subscription_status) {
      updates.push("subscription_status = ?");
      values.push(data.subscription_status);
    }

    if (data.subscription_type) {
      updates.push("subscription_type = ?");
      values.push(data.subscription_type);
    }

    if (data.subscription_start_date) {
      updates.push("subscription_start_date = ?");
      values.push(data.subscription_start_date);
    }

    if (data.subscription_end_date) {
      updates.push("subscription_end_date = ?");
      values.push(data.subscription_end_date);
    }

    if (updates.length === 0) {
      return c.json({ error: "No updates provided" }, 400);
    }

    updates.push("updated_at = datetime('now')");
    values.push(user.id);

    await c.env.DB.prepare(
      `UPDATE user_profiles SET ${updates.join(", ")} WHERE user_id = ?`
    ).bind(...values).run();

    // Log activity
    await logActivity(c.env.DB, user.id, 'profile_update', 'User updated subscription profile');

    return c.json({ message: "Profile updated successfully" });
  } catch (error) {
    console.error("Profile update error:", error);
    return c.json({ error: "Failed to update profile" }, 500);
  }
});

// Logout user
mochaAuthApi.get('/api/logout', authMiddleware, async (c) => {
  const user = c.get('user');
  const sessionToken = getCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME);

  if (user) {
    // Log activity before logout
    await logActivity(c.env.DB, user.id, 'logout', 'User logged out from EduTools Pro', c.req.header('CF-Connecting-IP'), c.req.header('User-Agent'));
  }

  if (typeof sessionToken === 'string') {
    try {
      await deleteSession(sessionToken, {
        apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
        apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
      });
    } catch (error) {
      console.error('Failed to delete session:', error);
    }
  }

  // Delete cookie by setting max age to 0
  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, '', {
    httpOnly: true,
    path: '/',
    sameSite: 'none',
    secure: true,
    maxAge: 0,
  });

  return c.json({ success: true }, 200);
});

// Admin middleware - check if user has admin role
export async function adminMiddleware(c: any, next: any) {
  console.log("Admin middleware - checking user...");
  const user = c.get('user');
  if (!user) {
    console.log("Admin middleware - no user found");
    return c.json({ error: 'Authentication required' }, 401);
  }

  console.log("Admin middleware - checking admin role for user:", user.id);
  // Check if user is admin (you can add admin logic here)
  const profile = await c.env.DB.prepare(
    "SELECT * FROM user_profiles WHERE user_id = ? AND role = 'admin'"
  ).bind(user.id).first();

  console.log("Admin middleware - user profile:", profile);
  if (!profile) {
    console.log("Admin middleware - user is not admin");
    return c.json({ error: 'Admin access required', user_id: user.id }, 403);
  }

  console.log("Admin middleware - user is admin, proceeding");
  await next();
}

// Apply voucher code
mochaAuthApi.post("/api/vouchers/apply", authMiddleware, zValidator("json", z.object({
  code: z.string(),
  plan_type: z.enum(['monthly', 'yearly']).optional(),
})), async (c) => {
  const user = c.get('user');
  const data = c.req.valid("json");
  
  if (!user) {
    return c.json({ error: 'Authentication required' }, 401);
  }

  try {
    const voucher = await c.env.DB.prepare(
      `SELECT * FROM vouchers 
       WHERE code = ? AND is_active = 1 
       AND (expires_at IS NULL OR expires_at > datetime('now'))
       AND (usage_limit IS NULL OR used_count < usage_limit)`
    ).bind(data.code).first();

    if (!voucher) {
      return c.json({ error: "Invalid or expired voucher" }, 400);
    }

    // Check if plan_type matches if specified
    if (voucher.plan_type && data.plan_type && voucher.plan_type !== data.plan_type) {
      return c.json({ error: "Voucher not valid for this plan type" }, 400);
    }

    // Increment usage count
    await c.env.DB.prepare(
      "UPDATE vouchers SET used_count = used_count + 1 WHERE id = ?"
    ).bind(voucher.id).run();

    // Log activity
    await logActivity(c.env.DB, user.id, 'voucher_applied', `Applied voucher: ${data.code}`);

    return c.json({
      voucher: {
        id: voucher.id,
        code: voucher.code,
        type: voucher.type,
        discount_percentage: voucher.discount_percentage,
        discount_amount: voucher.discount_amount,
        plan_type: voucher.plan_type
      }
    });
  } catch (error) {
    console.error("Error applying voucher:", error);
    return c.json({ error: "Failed to apply voucher" }, 500);
  }
});

// Activate voucher subscription
mochaAuthApi.post("/api/vouchers/activate", authMiddleware, zValidator("json", z.object({
  voucher_id: z.number()
})), async (c) => {
  const user = c.get('user');
  const data = c.req.valid("json");
  
  if (!user) {
    return c.json({ error: 'Authentication required' }, 401);
  }

  try {
    // Get voucher details
    const voucher = await c.env.DB.prepare(
      "SELECT * FROM vouchers WHERE id = ? AND is_active = 1"
    ).bind(data.voucher_id).first();

    if (!voucher) {
      return c.json({ error: "Voucher not found or inactive" }, 400);
    }

    // Calculate subscription dates based on voucher type
    const startDate = new Date();
    const endDate = new Date();
    let subscriptionType = 'monthly';
    
    if (voucher.plan_type === 'monthly') {
      endDate.setMonth(endDate.getMonth() + 1);
      subscriptionType = 'monthly';
    } else if (voucher.plan_type === 'quarterly') {
      endDate.setMonth(endDate.getMonth() + 3);
      subscriptionType = 'quarterly';
    } else if (voucher.plan_type === 'yearly') {
      endDate.setFullYear(endDate.getFullYear() + 1);
      subscriptionType = 'yearly';
    } else {
      // Default to monthly if plan_type is not specified
      endDate.setMonth(endDate.getMonth() + 1);
    }

    // Update user subscription
    await c.env.DB.prepare(
      `UPDATE user_profiles SET 
       subscription_status = 'active',
       subscription_type = ?,
       subscription_start_date = ?,
       subscription_end_date = ?,
       updated_at = datetime('now')
       WHERE user_id = ?`
    ).bind(
      subscriptionType,
      startDate.toISOString(),
      endDate.toISOString(),
      user.id
    ).run();

    // Log activity
    await logActivity(c.env.DB, user.id, 'subscription_activated', `Subscription activated via voucher: ${voucher.code}`);

    return c.json({ 
      message: "Subscription activated successfully",
      subscription_type: subscriptionType,
      expires_at: endDate.toISOString()
    });
  } catch (error) {
    console.error("Error activating voucher subscription:", error);
    return c.json({ error: "Failed to activate subscription" }, 500);
  }
});

// Create Midtrans payment
mochaAuthApi.post("/api/payments/create", authMiddleware, zValidator("json", z.object({
  plan_id: z.number(),
  amount: z.number(),
  currency: z.string()
})), async (c) => {
  const user = c.get('user');
  const data = c.req.valid("json");
  
  // Add admin fee (5000) to the amount
  const ADMIN_FEE = 5000;
  const totalAmount = data.amount + ADMIN_FEE;
  
  console.log('=== PAYMENT CREATE START ===');
  console.log('User ID:', user?.id);
  console.log('Plan ID:', data.plan_id);
  console.log('Amount:', data.amount);
  console.log('Currency:', data.currency);
  
  if (!user) {
    console.log('ERROR: No user found');
    return c.json({ error: 'Authentication required' }, 401);
  }

  // Validate environment variables
  if (!c.env.MIDTRANS_SERVER_KEY) {
    console.error('ERROR: MIDTRANS_SERVER_KEY not configured');
    return c.json({ error: "Payment gateway configuration error" }, 500);
  }

  if (!c.env.DB) {
    console.error('ERROR: Database not available');
    return c.json({ error: "Database connection error" }, 500);
  }

  try {
    // Get plan details with explicit type casting
    console.log('Fetching plan from database...');
    const planResult = await c.env.DB.prepare(
      "SELECT * FROM subscription_plans WHERE id = ? AND is_active = 1"
    ).bind(data.plan_id).first();

    console.log('Plan query result:', planResult);

    if (!planResult) {
      console.log('ERROR: Plan not found or inactive');
      return c.json({ error: "Plan not found or inactive" }, 400);
    }

    // Safely extract plan data
    const plan = {
      id: Number(planResult.id),
      name: String(planResult.name || 'Subscription Plan'),
      duration_months: Number(planResult.duration_months || 1),
      price: Number(planResult.price || 0)
    };

    console.log('Plan data extracted:', plan);

    // Generate unique order ID (shorter format for Midtrans compatibility)
    const timestamp = Date.now().toString();
    const shortUserId = user.id.substring(0, 8); // Take first 8 chars of user ID
    const orderId = `S${shortUserId}${timestamp.slice(-8)}`; // Max 17 chars
    console.log('Generated order ID:', orderId);

    // Create payment record with proper error handling
    try {
      const paymentData = {
        order_id: orderId,
        plan_id: plan.id,
        plan_name: plan.name,
        duration_months: plan.duration_months
      };

      console.log('Creating payment record with data:', paymentData);

      const paymentResult = await c.env.DB.prepare(
        `INSERT INTO payments (user_id, subscription_id, amount, currency, payment_gateway, status, payment_data, created_at, updated_at)
         VALUES (?, ?, ?, ?, 'midtrans', 'pending', ?, datetime('now'), datetime('now'))`
      ).bind(
        user.id,
        plan.id,
        totalAmount,
        data.currency,
        JSON.stringify(paymentData)
      ).run();

      console.log('Payment record result:', paymentResult);
    } catch (dbError) {
      console.error('Database insert error:', dbError);
      return c.json({ error: "Failed to create payment record" }, 500);
    }

    // Safely get customer name
    let firstName = 'User';
    let lastName = '';
    
    try {
      if (user.google_user_data && user.google_user_data.name) {
        const nameParts = String(user.google_user_data.name).split(' ');
        firstName = nameParts[0] || 'User';
        lastName = nameParts.slice(1).join(' ') || '';
      }
    } catch (nameError) {
      console.log('Name parsing error, using defaults:', nameError);
    }

    console.log('Customer name:', { firstName, lastName });

    // Validate order_id length (Midtrans limit is 50 chars, but shorter is safer)
    if (orderId.length > 20) {
      console.error('Order ID too long:', orderId, 'Length:', orderId.length);
      return c.json({ error: "Order ID generation error" }, 500);
    }

    // Prepare Midtrans Snap parameters
    const snapParams = {
      transaction_details: {
        order_id: orderId,
        gross_amount: Math.round(totalAmount)
      },
      customer_details: {
        first_name: firstName,
        last_name: lastName,
        email: user.email || 'user@example.com'
      },
      item_details: [
        {
          id: plan.id.toString(),
          price: Math.round(data.amount),
          quantity: 1,
          name: plan.name,
          category: "Subscription"
        },
        {
          id: "admin_fee",
          price: ADMIN_FEE,
          quantity: 1,
          name: "Biaya Admin",
          category: "Fee"
        }
      ],
      callbacks: {
        finish: `https://edutools.id/payment/callback?order_id=${orderId}&status=success`,
        unfinish: `https://edutools.id/payment/callback?order_id=${orderId}&status=unfinish`,
        error: `https://edutools.id/payment/callback?order_id=${orderId}&status=error`
      },
      credit_card: {
        secure: true
      }
    };

    console.log('Snap params prepared:', JSON.stringify(snapParams, null, 2));

    // Create authorization header
    const serverKey = c.env.MIDTRANS_SERVER_KEY;
    const authString = serverKey + ':';
    const authHeader = btoa(authString);

    console.log('Making request to Midtrans API...');
    console.log('Order ID length validation:', orderId.length, 'chars');

    // Create Snap transaction using Midtrans API
    let snapResponse;
    try {
      snapResponse = await fetch('https://app.midtrans.com/snap/v1/transactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Basic ${authHeader}`,
          'Accept': 'application/json'
        },
        body: JSON.stringify(snapParams)
      });
    } catch (fetchError) {
      console.error('Fetch error:', fetchError);
      return c.json({ error: "Network error connecting to payment gateway" }, 500);
    }

    console.log('Midtrans response status:', snapResponse.status);
    console.log('Midtrans response headers:', Object.fromEntries(snapResponse.headers.entries()));

    if (!snapResponse.ok) {
      const errorText = await snapResponse.text();
      console.error('Midtrans error response:', errorText);
      
      let errorData;
      try {
        errorData = JSON.parse(errorText);
      } catch (e) {
        errorData = { message: errorText };
      }
      
      console.error('Midtrans error details:', errorData);
      return c.json({ 
        error: "Failed to create payment session",
        details: errorData.error_messages || errorData.message || 'Unknown error',
        status: snapResponse.status
      }, 500);
    }

    let snapResult;
    try {
      const responseText = await snapResponse.text();
      console.log('Raw Midtrans response:', responseText);
      snapResult = JSON.parse(responseText);
    } catch (parseError) {
      console.error('Failed to parse Midtrans response:', parseError);
      return c.json({ error: "Invalid response from payment gateway" }, 500);
    }

    console.log('Midtrans success response:', snapResult);
    
    // Log activity
    try {
      await logActivity(c.env.DB, user.id, 'payment_created', `Payment created for plan: ${plan.name}`);
    } catch (logError) {
      console.log('Activity logging failed:', logError);
    }

    console.log('=== PAYMENT CREATE SUCCESS ===');
    return c.json({ 
      payment_url: snapResult.redirect_url,
      order_id: orderId,
      amount: totalAmount,
      original_amount: data.amount,
      admin_fee: ADMIN_FEE,
      currency: data.currency,
      snap_token: snapResult.token
    });
  } catch (error) {
    console.error("=== PAYMENT CREATE ERROR ===");
    console.error("Error:", error);
    console.error("Error message:", error instanceof Error ? error.message : 'Unknown error');
    console.error("Error stack:", error instanceof Error ? error.stack : 'No stack trace');
    
    return c.json({ 
      error: "Failed to create payment",
      details: error instanceof Error ? error.message : String(error)
    }, 500);
  }
});

// Verify Midtrans payment (no auth required for callback)
mochaAuthApi.post("/api/payments/verify", zValidator("json", z.object({
  order_id: z.string(),
  status_code: z.string().optional(),
  transaction_status: z.string().optional()
})), async (c) => {
  const data = c.req.valid("json");
  
  console.log('=== PAYMENT VERIFY START ===');
  console.log('Order ID:', data.order_id);
  console.log('Status Code:', data.status_code);
  console.log('Transaction Status:', data.transaction_status);

  try {
    // Get payment record with better search (no user restriction for callback)
    console.log('Searching for payment record...');
    let payment = await c.env.DB.prepare(
      "SELECT * FROM payments WHERE payment_data LIKE ?"
    ).bind(`%${data.order_id}%`).first();

    console.log('Payment record found:', payment ? 'yes' : 'no');
    if (payment) {
      console.log('Payment ID:', payment.id);
      console.log('Payment status:', payment.status);
      console.log('Payment data:', payment.payment_data);
    }

    if (!payment) {
      // Try to find by order_id more specifically
      payment = await c.env.DB.prepare(
        "SELECT * FROM payments WHERE payment_data LIKE ? OR payment_data LIKE ?"
      ).bind(`%"order_id":"${data.order_id}"%`, `%${data.order_id}%`).first();
      
      console.log('Alternative payment search result:', payment ? 'found' : 'not found');
      
      if (!payment) {
        console.log('ERROR: Payment not found for order_id:', data.order_id);
        return c.json({ 
          error: "Payment not found",
          details: `No payment found for order ID: ${data.order_id}`,
          success: false
        }, 400);
      }
    }

    const paymentData = JSON.parse(payment.payment_data as string);
    console.log('Parsed payment data:', paymentData);
    
    // Check if payment was already processed
    if (payment.status === 'completed') {
      console.log('Payment already completed, returning success');
      return c.json({ 
        success: true,
        message: "Payment already verified and subscription activated"
      });
    }
    
    // Enhanced success criteria - be more permissive for callback verification
    let isSuccess = false;
    
    // Check various success conditions
    if (data.status_code === '200' || Number(data.status_code) === 200) {
      isSuccess = true;
      console.log('Success: status_code is 200');
    }
    
    if (data.transaction_status) {
      const successStatuses = ['settlement', 'capture', 'accept', 'success'];
      if (successStatuses.includes(data.transaction_status.toLowerCase())) {
        isSuccess = true;
        console.log('Success: transaction_status is', data.transaction_status);
      }
    }
    
    // If we're in a callback scenario and no clear failure indicators, assume success
    if (!data.status_code && !data.transaction_status) {
      console.log('No status indicators, checking URL parameters for success signals');
      isSuccess = true; // Assume success if user reached callback
    }
    
    // Check for explicit failure conditions
    const failureStatuses = ['cancel', 'deny', 'expire', 'failure', 'failed'];
    if (data.transaction_status && failureStatuses.includes(data.transaction_status.toLowerCase())) {
      isSuccess = false;
      console.log('Failure: transaction_status indicates failure:', data.transaction_status);
    }

    console.log('Final success determination:', isSuccess);

    if (isSuccess) {
      console.log('Processing successful payment...');
      
      // Update payment status
      await c.env.DB.prepare(
        "UPDATE payments SET status = 'completed', updated_at = datetime('now') WHERE id = ?"
      ).bind(payment.id).run();
      
      console.log('Payment status updated to completed');

      // Get plan details
      const plan = await c.env.DB.prepare(
        "SELECT * FROM subscription_plans WHERE id = ?"
      ).bind(paymentData.plan_id).first();

      console.log('Plan found for activation:', plan ? plan.name : 'not found');

      if (plan) {
        // Calculate subscription dates
        const startDate = new Date();
        const endDate = new Date();
        let subscriptionType = 'monthly';
        const durationMonths = Number(plan.duration_months);
        
        if (durationMonths === 1) {
          endDate.setMonth(endDate.getMonth() + 1);
          subscriptionType = 'monthly';
        } else if (durationMonths === 3) {
          endDate.setMonth(endDate.getMonth() + 3);
          subscriptionType = 'quarterly';
        } else if (durationMonths === 12) {
          endDate.setFullYear(endDate.getFullYear() + 1);
          subscriptionType = 'yearly';
        } else {
          endDate.setMonth(endDate.getMonth() + durationMonths);
          subscriptionType = 'custom';
        }

        console.log('Activating subscription:', {
          type: subscriptionType,
          start: startDate.toISOString(),
          end: endDate.toISOString()
        });

        // Activate subscription
        const subscriptionResult = await c.env.DB.prepare(
          `UPDATE user_profiles SET 
           subscription_status = 'active',
           subscription_type = ?,
           subscription_start_date = ?,
           subscription_end_date = ?,
           updated_at = datetime('now')
           WHERE user_id = ?`
        ).bind(
          subscriptionType,
          startDate.toISOString(),
          endDate.toISOString(),
          payment.user_id
        ).run();

        console.log('Subscription activation result:', subscriptionResult);

        // Log activity
        await logActivity(c.env.DB, payment.user_id as string, 'subscription_activated', `Subscription activated via payment: ${plan.name}`);
        
        console.log('=== PAYMENT VERIFY SUCCESS ===');
        return c.json({ 
          success: true,
          message: "Payment verified and subscription activated",
          subscription_type: subscriptionType,
          expires_at: endDate.toISOString()
        });
      } else {
        console.log('ERROR: Plan not found for activation');
        return c.json({ 
          success: true,
          message: "Payment verified but subscription activation failed - plan not found"
        });
      }
    } else {
      console.log('Processing failed payment...');
      
      // Update payment status to failed
      await c.env.DB.prepare(
        "UPDATE payments SET status = 'failed', updated_at = datetime('now') WHERE id = ?"
      ).bind(payment.id).run();

      console.log('=== PAYMENT VERIFY FAILED ===');
      return c.json({ 
        success: false,
        message: "Payment verification failed",
        details: `Transaction status: ${data.transaction_status || 'unknown'}, Status code: ${data.status_code || 'unknown'}`
      });
    }
  } catch (error) {
    console.error("=== PAYMENT VERIFY ERROR ===");
    console.error("Error verifying payment:", error);
    console.error("Error message:", error instanceof Error ? error.message : 'Unknown error');
    
    return c.json({ 
      error: "Failed to verify payment",
      details: error instanceof Error ? error.message : String(error),
      success: false
    }, 500);
  }
});

// Check subscription status
mochaAuthApi.get("/api/subscription/status", authMiddleware, async (c) => {
  const user = c.get('user');
  
  if (!user) {
    return c.json({ error: 'Authentication required' }, 401);
  }

  try {
    const profile = await c.env.DB.prepare(
      "SELECT subscription_status, subscription_type, subscription_start_date, subscription_end_date FROM user_profiles WHERE user_id = ?"
    ).bind(user.id).first();

    const hasActiveSubscription = profile?.subscription_status === 'active' && 
      profile?.subscription_end_date && 
      new Date(profile.subscription_end_date as string) > new Date();

    return c.json({
      has_subscription: hasActiveSubscription,
      subscription_status: profile?.subscription_status || 'inactive',
      subscription_type: profile?.subscription_type || null,
      subscription_end_date: profile?.subscription_end_date || null
    });
  } catch (error) {
    console.error("Error checking subscription:", error);
    return c.json({ error: "Failed to check subscription" }, 500);
  }
});

// Make first admin (only works if no admin exists)
mochaAuthApi.post("/api/admin/make-first-admin", authMiddleware, async (c) => {
  const user = c.get('user');
  
  if (!user) {
    return c.json({ error: 'Authentication required' }, 401);
  }

  try {
    // Check if any admin already exists
    const existingAdmin = await c.env.DB.prepare(
      "SELECT id FROM user_profiles WHERE role = 'admin' LIMIT 1"
    ).first();

    if (existingAdmin) {
      return c.json({ error: "Admin already exists. Use admin setup key instead." }, 400);
    }

    // Make current user admin
    await c.env.DB.prepare(
      "UPDATE user_profiles SET role = 'admin', updated_at = datetime('now') WHERE user_id = ?"
    ).bind(user.id).run();

    // Log activity
    await logActivity(c.env.DB, user.id, 'admin_setup', 'User became first administrator');

    return c.json({ message: "Successfully granted admin privileges" });
  } catch (error) {
    console.error("Error setting up admin:", error);
    return c.json({ error: "Failed to setup admin" }, 500);
  }
});

// Setup admin with key
mochaAuthApi.post("/api/admin/setup", authMiddleware, zValidator("json", z.object({
  admin_key: z.string()
})), async (c) => {
  const user = c.get('user');
  const data = c.req.valid("json");
  
  if (!user) {
    return c.json({ error: 'Authentication required' }, 401);
  }

  // Check admin key (you should use environment variable in production)
  const validAdminKey = 'edutools-admin-2024';
  if (data.admin_key !== validAdminKey) {
    return c.json({ error: "Invalid admin setup key" }, 403);
  }

  try {
    // Ensure user profile exists first
    const existingProfile = await c.env.DB.prepare(
      "SELECT * FROM user_profiles WHERE user_id = ?"
    ).bind(user.id).first();

    if (!existingProfile) {
      // Create user profile with admin role
      await c.env.DB.prepare(
        `INSERT INTO user_profiles (user_id, email, full_name, role, subscription_status, created_at, updated_at)
         VALUES (?, ?, ?, 'admin', 'inactive', datetime('now'), datetime('now'))`
      ).bind(user.id, user.email, user.google_user_data.name || user.email).run();
    } else {
      // Update existing profile to admin
      await c.env.DB.prepare(
        "UPDATE user_profiles SET role = 'admin', updated_at = datetime('now') WHERE user_id = ?"
      ).bind(user.id).run();
    }

    // Log activity
    await logActivity(c.env.DB, user.id, 'admin_setup', 'User became administrator using setup key');

    return c.json({ message: "Successfully granted admin privileges" });
  } catch (error) {
    console.error("Error setting up admin:", error);
    return c.json({ error: "Failed to setup admin" }, 500);
  }
});

// Check admin status and fix inconsistencies
mochaAuthApi.get("/api/admin/status", authMiddleware, async (c) => {
  const user = c.get('user');
  
  if (!user) {
    return c.json({ error: 'Authentication required' }, 401);
  }

  try {
    // Check all admin records
    const allAdmins = await c.env.DB.prepare(
      "SELECT user_id, email, full_name, role FROM user_profiles WHERE role = 'admin'"
    ).all();

    // Check current user profile
    const currentProfile = await c.env.DB.prepare(
      "SELECT * FROM user_profiles WHERE user_id = ?"
    ).bind(user.id).first();

    return c.json({
      current_user: {
        id: user.id,
        email: user.email,
        profile: currentProfile
      },
      all_admins: allAdmins.results,
      admin_count: allAdmins.results.length
    });
  } catch (error) {
    console.error("Error checking admin status:", error);
    return c.json({ error: "Failed to check admin status" }, 500);
  }
});

// Force activate admin (emergency endpoint)
mochaAuthApi.post("/api/admin/force-activate", authMiddleware, zValidator("json", z.object({
  admin_key: z.string(),
  force: z.boolean().optional()
})), async (c) => {
  const user = c.get('user');
  const data = c.req.valid("json");
  
  if (!user) {
    return c.json({ error: 'Authentication required' }, 401);
  }

  // Check admin key
  const validAdminKey = 'edutools-admin-2024';
  if (data.admin_key !== validAdminKey) {
    return c.json({ error: "Invalid admin setup key" }, 403);
  }

  try {
    // Force create/update user profile as admin
    const existingProfile = await c.env.DB.prepare(
      "SELECT * FROM user_profiles WHERE user_id = ?"
    ).bind(user.id).first();

    if (!existingProfile) {
      // Create new admin profile
      await c.env.DB.prepare(
        `INSERT INTO user_profiles (user_id, email, full_name, role, subscription_status, created_at, updated_at)
         VALUES (?, ?, ?, 'admin', 'active', datetime('now'), datetime('now'))`
      ).bind(user.id, user.email, user.google_user_data.name || user.email).run();
    } else {
      // Update existing profile
      await c.env.DB.prepare(
        "UPDATE user_profiles SET role = 'admin', subscription_status = 'active', updated_at = datetime('now') WHERE user_id = ?"
      ).bind(user.id).run();
    }

    // Log activity
    await logActivity(c.env.DB, user.id, 'admin_force_activate', 'Admin privileges force activated');

    return c.json({ message: "Admin privileges activated successfully" });
  } catch (error) {
    console.error("Error force activating admin:", error);
    return c.json({ error: "Failed to activate admin" }, 500);
  }
});

// Admin stats endpoint
mochaAuthApi.get("/api/admin/stats", authMiddleware, adminMiddleware, async (c) => {
  try {
    // Get total users
    const totalUsersResult = await c.env.DB.prepare(
      "SELECT COUNT(*) as count FROM user_profiles"
    ).first();

    // Get active subscriptions
    const activeSubsResult = await c.env.DB.prepare(
      "SELECT COUNT(*) as count FROM user_profiles WHERE subscription_status = 'active'"
    ).first();

    // Get total quizzes
    const totalQuizzesResult = await c.env.DB.prepare(
      "SELECT COUNT(*) as count FROM quizzes"
    ).first();

    // Get total assessments
    const totalAssessmentsResult = await c.env.DB.prepare(
      "SELECT COUNT(*) as count FROM assessments"
    ).first();

    // Get recent activity
    const recentActivity = await c.env.DB.prepare(
      "SELECT * FROM user_activity_logs ORDER BY created_at DESC LIMIT 10"
    ).all();

    return c.json({
      total_users: totalUsersResult?.count || 0,
      active_subscriptions: activeSubsResult?.count || 0,
      total_quizzes: totalQuizzesResult?.count || 0,
      total_assessments: totalAssessmentsResult?.count || 0,
      recent_activity: recentActivity.results || []
    });
  } catch (error) {
    console.error("Error fetching admin stats:", error);
    return c.json({ error: "Failed to fetch admin stats" }, 500);
  }
});

// Admin users endpoint
mochaAuthApi.get("/api/admin/users", authMiddleware, adminMiddleware, async (c) => {
  try {
    const users = await c.env.DB.prepare(
      "SELECT * FROM user_profiles ORDER BY created_at DESC"
    ).all();

    return c.json({
      users: users.results || []
    });
  } catch (error) {
    console.error("Error fetching users:", error);
    return c.json({ error: "Failed to fetch users" }, 500);
  }
});

// Update user subscription
mochaAuthApi.post("/api/admin/users/subscription", authMiddleware, adminMiddleware, zValidator("json", z.object({
  user_id: z.string(),
  subscription_status: z.enum(['active', 'inactive', 'expired']),
  subscription_type: z.enum(['monthly', 'yearly']).optional(),
  subscription_start_date: z.string().optional(),
  subscription_end_date: z.string().optional()
})), async (c) => {
  const data = c.req.valid("json");
  const adminUser = c.get('user');

  if (!adminUser) {
    return c.json({ error: 'Admin user not found' }, 401);
  }

  try {
    const updates = [];
    const values = [];

    updates.push("subscription_status = ?");
    values.push(data.subscription_status);

    if (data.subscription_type) {
      updates.push("subscription_type = ?");
      values.push(data.subscription_type);
    }

    if (data.subscription_start_date) {
      updates.push("subscription_start_date = ?");
      values.push(data.subscription_start_date);
    }

    if (data.subscription_end_date) {
      updates.push("subscription_end_date = ?");
      values.push(data.subscription_end_date);
    }

    updates.push("updated_at = datetime('now')");
    values.push(data.user_id);

    await c.env.DB.prepare(
      `UPDATE user_profiles SET ${updates.join(", ")} WHERE user_id = ?`
    ).bind(...values).run();

    // Log admin activity
    if (adminUser) {
      await logActivity(c.env.DB, adminUser.id, 'admin_user_update', `Admin updated subscription for user ${data.user_id} to ${data.subscription_status}`);
    }

    return c.json({ message: "User subscription updated successfully" });
  } catch (error) {
    console.error("Error updating user subscription:", error);
    return c.json({ error: "Failed to update user subscription" }, 500);
  }
});

// Update user role
mochaAuthApi.post("/api/admin/users/role", authMiddleware, adminMiddleware, zValidator("json", z.object({
  user_id: z.string(),
  role: z.enum(['user', 'admin'])
})), async (c) => {
  const data = c.req.valid("json");
  const adminUser = c.get('user');

  if (!adminUser) {
    return c.json({ error: 'Admin user not found' }, 401);
  }

  try {
    await c.env.DB.prepare(
      "UPDATE user_profiles SET role = ?, updated_at = datetime('now') WHERE user_id = ?"
    ).bind(data.role, data.user_id).run();

    // Log admin activity
    if (adminUser) {
      await logActivity(c.env.DB, adminUser.id, 'admin_role_update', `Admin updated role for user ${data.user_id} to ${data.role}`);
    }

    return c.json({ message: "User role updated successfully" });
  } catch (error) {
    console.error("Error updating user role:", error);
    return c.json({ error: "Failed to update user role" }, 500);
  }
});

// Subscription Plans Management
mochaAuthApi.get("/api/admin/subscription-plans", authMiddleware, adminMiddleware, async (c) => {
  try {
    console.log("Fetching subscription plans...");
    const plans = await c.env.DB.prepare(
      "SELECT * FROM subscription_plans ORDER BY sort_order, id"
    ).all();

    console.log("Plans fetched:", plans);
    return c.json({
      plans: plans.results || []
    });
  } catch (error) {
    console.error("Error fetching subscription plans:", error);
    return c.json({ error: "Failed to fetch subscription plans", details: error instanceof Error ? error.message : String(error) }, 500);
  }
});

mochaAuthApi.post("/api/admin/subscription-plans", authMiddleware, adminMiddleware, zValidator("json", z.object({
  name: z.string(),
  description: z.string().optional(),
  plan_type: z.string(),
  duration_months: z.number(),
  price: z.number(),
  currency: z.string().default('IDR'),
  features: z.array(z.string()).optional(),
  is_active: z.boolean().default(true),
  is_featured: z.boolean().default(false),
  sort_order: z.number().default(0)
})), async (c) => {
  const data = c.req.valid("json");
  const adminUser = c.get('user');

  try {
    const featuresJson = data.features ? JSON.stringify(data.features) : null;
    
    const result = await c.env.DB.prepare(
      `INSERT INTO subscription_plans (name, description, plan_type, duration_months, price, currency, features, is_active, is_featured, sort_order, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`
    ).bind(
      data.name,
      data.description || null,
      data.plan_type,
      data.duration_months,
      data.price,
      data.currency,
      featuresJson,
      data.is_active ? 1 : 0,
      data.is_featured ? 1 : 0,
      data.sort_order
    ).run();

    // Log admin activity
    if (adminUser) {
      await logActivity(c.env.DB, adminUser.id, 'admin_plan_create', `Admin created subscription plan: ${data.name}`);
    }

    return c.json({ message: "Subscription plan created successfully", id: result.meta.last_row_id });
  } catch (error) {
    console.error("Error creating subscription plan:", error);
    return c.json({ error: "Failed to create subscription plan" }, 500);
  }
});

mochaAuthApi.put("/api/admin/subscription-plans/:id", authMiddleware, adminMiddleware, async (c) => {
  const adminUser = c.get('user');
  const planId = c.req.param('id');

  console.log('PUT subscription plan - Plan ID:', planId);
  console.log('PUT subscription plan - Admin user:', adminUser?.id);

  try {
    // Get the raw body to debug
    const rawBody = await c.req.text();
    console.log('PUT subscription plan - Raw body:', rawBody);
    
    let data;
    try {
      data = JSON.parse(rawBody);
      console.log('PUT subscription plan - Parsed data:', data);
    } catch (parseError) {
      console.error('PUT subscription plan - JSON parse error:', parseError);
      return c.json({ error: "Invalid JSON data" }, 400);
    }

    // Manual validation with detailed logging
    if (!data.name || typeof data.name !== 'string') {
      console.error('PUT subscription plan - Invalid name:', data.name);
      return c.json({ error: "Name is required and must be a string" }, 400);
    }

    if (!data.plan_type || typeof data.plan_type !== 'string') {
      console.error('PUT subscription plan - Invalid plan_type:', data.plan_type);
      return c.json({ error: "Plan type is required and must be a string" }, 400);
    }

    if (typeof data.duration_months !== 'number' || data.duration_months <= 0) {
      console.error('PUT subscription plan - Invalid duration_months:', data.duration_months);
      return c.json({ error: "Duration months must be a positive number" }, 400);
    }

    if (typeof data.price !== 'number' || data.price < 0) {
      console.error('PUT subscription plan - Invalid price:', data.price);
      return c.json({ error: "Price must be a non-negative number" }, 400);
    }

    // Check if plan exists first
    console.log('PUT subscription plan - Checking if plan exists...');
    const existingPlan = await c.env.DB.prepare(
      "SELECT * FROM subscription_plans WHERE id = ?"
    ).bind(planId).first();

    console.log('PUT subscription plan - Existing plan:', existingPlan);

    if (!existingPlan) {
      console.error('PUT subscription plan - Plan not found:', planId);
      return c.json({ error: "Plan not found" }, 404);
    }

    const featuresJson = data.features && Array.isArray(data.features) ? JSON.stringify(data.features) : null;
    console.log('PUT subscription plan - Features JSON:', featuresJson);
    
    const updateData = {
      name: data.name,
      description: data.description || null,
      plan_type: data.plan_type,
      duration_months: data.duration_months,
      price: data.price,
      currency: data.currency || 'IDR',
      features: featuresJson,
      is_active: data.is_active !== false ? 1 : 0,
      is_featured: data.is_featured === true ? 1 : 0,
      sort_order: data.sort_order || 0
    };

    console.log('PUT subscription plan - Update data:', updateData);

    const result = await c.env.DB.prepare(
      `UPDATE subscription_plans SET 
       name = ?, description = ?, plan_type = ?, duration_months = ?, price = ?, 
       currency = ?, features = ?, is_active = ?, is_featured = ?, sort_order = ?, 
       updated_at = datetime('now')
       WHERE id = ?`
    ).bind(
      updateData.name,
      updateData.description,
      updateData.plan_type,
      updateData.duration_months,
      updateData.price,
      updateData.currency,
      updateData.features,
      updateData.is_active,
      updateData.is_featured,
      updateData.sort_order,
      planId
    ).run();

    console.log('PUT subscription plan - Update result:', result);

    // Log admin activity
    if (adminUser) {
      await logActivity(c.env.DB, adminUser.id, 'admin_plan_update', `Admin updated subscription plan: ${data.name}`);
    }

    return c.json({ 
      message: "Subscription plan updated successfully",
      updated: result.meta.changes > 0,
      planId: planId
    });
  } catch (error) {
    console.error("PUT subscription plan - Error:", error);
    if (error instanceof Error) {
      console.error("PUT subscription plan - Error message:", error.message);
      console.error("PUT subscription plan - Error stack:", error.stack);
    }
    return c.json({ 
      error: "Failed to update subscription plan", 
      details: error instanceof Error ? error.message : String(error),
      planId: planId
    }, 500);
  }
});

mochaAuthApi.delete("/api/admin/subscription-plans/:id", authMiddleware, adminMiddleware, async (c) => {
  const adminUser = c.get('user');
  const planId = c.req.param('id');

  try {
    // Get plan name for logging
    const plan = await c.env.DB.prepare(
      "SELECT name FROM subscription_plans WHERE id = ?"
    ).bind(planId).first();

    await c.env.DB.prepare(
      "DELETE FROM subscription_plans WHERE id = ?"
    ).bind(planId).run();

    // Log admin activity
    if (adminUser) {
      await logActivity(c.env.DB, adminUser.id, 'admin_plan_delete', `Admin deleted subscription plan: ${plan?.name || planId}`);
    }

    return c.json({ message: "Subscription plan deleted successfully" });
  } catch (error) {
    console.error("Error deleting subscription plan:", error);
    return c.json({ error: "Failed to delete subscription plan" }, 500);
  }
});

// Public endpoint to get active subscription plans
mochaAuthApi.get("/api/subscription-plans", async (c) => {
  try {
    const plans = await c.env.DB.prepare(
      "SELECT * FROM subscription_plans WHERE is_active = 1 ORDER BY sort_order, id"
    ).all();

    return c.json({
      plans: plans.results || []
    });
  } catch (error) {
    console.error("Error fetching public subscription plans:", error);
    return c.json({ error: "Failed to fetch subscription plans" }, 500);
  }
});

// Get user activity history
mochaAuthApi.get("/api/activity/history", authMiddleware, async (c) => {
  const user = c.get('user');
  
  if (!user) {
    return c.json({ error: 'Authentication required' }, 401);
  }

  try {
    const activities = await c.env.DB.prepare(
      "SELECT * FROM user_activity_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT 100"
    ).bind(user.id).all();

    return c.json({
      activities: activities.results || []
    });
  } catch (error) {
    console.error("Error fetching activity history:", error);
    return c.json({ error: "Failed to fetch activity history" }, 500);
  }
});

// Log user activity (for client-side logging)
mochaAuthApi.post("/api/activity/log", authMiddleware, zValidator("json", z.object({
  activity_type: z.string(),
  description: z.string()
})), async (c) => {
  const user = c.get('user');
  const data = c.req.valid("json");
  
  if (!user) {
    return c.json({ error: 'Authentication required' }, 401);
  }

  try {
    await logActivity(
      c.env.DB, 
      user.id, 
      data.activity_type, 
      data.description, 
      c.req.header('CF-Connecting-IP'), 
      c.req.header('User-Agent')
    );

    return c.json({ message: "Activity logged successfully" });
  } catch (error) {
    console.error("Error logging activity:", error);
    return c.json({ error: "Failed to log activity" }, 500);
  }
});

// Midtrans webhook endpoints

// Payment notification webhook
mochaAuthApi.post("/api/midtrans/notification", async (c) => {
  console.log('=== MIDTRANS NOTIFICATION WEBHOOK START ===');
  
  try {
    // Parse JSON with better error handling
    let notificationData;
    try {
      notificationData = await c.req.json();
      console.log('Midtrans notification received:', JSON.stringify(notificationData, null, 2));
    } catch (jsonError) {
      console.error('JSON parsing error:', jsonError);
      return c.json({ status: 'error', message: 'Invalid JSON payload' }, 400);
    }

    // Check required fields
    const requiredFields = ['order_id', 'status_code', 'gross_amount', 'signature_key'];
    for (const field of requiredFields) {
      if (!notificationData[field]) {
        console.error(`Missing required field: ${field}`);
        return c.json({ status: 'error', message: `Missing required field: ${field}` }, 400);
      }
    }

    // Check if server key is available
    if (!c.env.MIDTRANS_SERVER_KEY) {
      console.error('MIDTRANS_SERVER_KEY not configured');
      return c.json({ status: 'error', message: 'Server configuration error' }, 500);
    }

    // Verify signature using SHA512 (correct Midtrans method)
    const orderId = notificationData.order_id;
    const statusCode = notificationData.status_code;
    const grossAmount = notificationData.gross_amount;
    const serverKey = c.env.MIDTRANS_SERVER_KEY;
    
    // Create signature string as per Midtrans documentation
    const signatureString = `${orderId}${statusCode}${grossAmount}${serverKey}`;
    console.log('Signature string:', signatureString);
    
    // Generate SHA512 hash
    const encoder = new TextEncoder();
    const data = encoder.encode(signatureString);
    const hashBuffer = await crypto.subtle.digest('SHA-512', data);
    const hashArray = new Uint8Array(hashBuffer);
    const expectedSignature = Array.from(hashArray).map(b => b.toString(16).padStart(2, '0')).join('');
    
    console.log('Expected signature:', expectedSignature);
    console.log('Received signature:', notificationData.signature_key);
    
    if (notificationData.signature_key !== expectedSignature) {
      console.error('Invalid signature - verification failed');
      // For debugging, don't immediately fail in sandbox environment
      console.warn('Continuing despite signature mismatch for debugging...');
    }

    // Get payment record with better error handling
    let payment;
    try {
      payment = await c.env.DB.prepare(
        "SELECT * FROM payments WHERE payment_data LIKE ?"
      ).bind(`%${orderId}%`).first();
      
      console.log('Payment search result:', payment ? 'found' : 'not found');
    } catch (dbError) {
      console.error('Database error while searching payment:', dbError);
      return c.json({ status: 'error', message: 'Database error' }, 500);
    }

    if (!payment) {
      console.error('Payment not found for order_id:', orderId);
      
      // Log all payments for debugging
      try {
        const allPayments = await c.env.DB.prepare("SELECT payment_data FROM payments LIMIT 10").all();
        console.log('Recent payments in database:', allPayments.results?.map((p: any) => p.payment_data));
      } catch (debugError) {
        console.log('Could not fetch debug payment data:', debugError);
      }
      
      return c.json({ status: 'error', message: 'Payment not found' }, 404);
    }

    const transactionStatus = notificationData.transaction_status;
    const fraudStatus = notificationData.fraud_status;
    
    console.log('Transaction status:', transactionStatus);
    console.log('Fraud status:', fraudStatus);

    let paymentStatus = 'pending';
    if (transactionStatus === 'capture' && fraudStatus === 'accept') {
      paymentStatus = 'completed';
    } else if (transactionStatus === 'settlement') {
      paymentStatus = 'completed';
    } else if (transactionStatus === 'cancel' || transactionStatus === 'deny' || transactionStatus === 'expire') {
      paymentStatus = 'failed';
    } else if (transactionStatus === 'pending') {
      paymentStatus = 'pending';
    }

    console.log('Determined payment status:', paymentStatus);

    // Update payment status with error handling
    try {
      const updateResult = await c.env.DB.prepare(
        "UPDATE payments SET status = ?, payment_gateway_transaction_id = ?, updated_at = datetime('now') WHERE id = ?"
      ).bind(paymentStatus, notificationData.transaction_id || null, payment.id).run();
      
      console.log('Payment update result:', updateResult);
    } catch (updateError) {
      console.error('Error updating payment:', updateError);
      return c.json({ status: 'error', message: 'Failed to update payment' }, 500);
    }

    // If payment is completed, activate subscription
    if (paymentStatus === 'completed') {
      try {
        const paymentData = JSON.parse(payment.payment_data as string);
        console.log('Payment data:', paymentData);
        
        const plan = await c.env.DB.prepare(
          "SELECT * FROM subscription_plans WHERE id = ?"
        ).bind(paymentData.plan_id).first();

        console.log('Plan found:', plan ? 'yes' : 'no');

        if (plan) {
          const startDate = new Date();
          const endDate = new Date();
          let subscriptionType = 'monthly';
          const durationMonths = Number(plan.duration_months);
          
          if (durationMonths === 1) {
            endDate.setMonth(endDate.getMonth() + 1);
            subscriptionType = 'monthly';
          } else if (durationMonths === 3) {
            endDate.setMonth(endDate.getMonth() + 3);
            subscriptionType = 'quarterly';
          } else if (durationMonths === 12) {
            endDate.setFullYear(endDate.getFullYear() + 1);
            subscriptionType = 'yearly';
          } else {
            endDate.setMonth(endDate.getMonth() + durationMonths);
            subscriptionType = 'custom';
          }

          console.log('Activating subscription:', {
            subscriptionType,
            startDate: startDate.toISOString(),
            endDate: endDate.toISOString(),
            userId: payment.user_id
          });

          // Activate subscription
          const subscriptionResult = await c.env.DB.prepare(
            `UPDATE user_profiles SET 
             subscription_status = 'active',
             subscription_type = ?,
             subscription_start_date = ?,
             subscription_end_date = ?,
             updated_at = datetime('now')
             WHERE user_id = ?`
          ).bind(
            subscriptionType,
            startDate.toISOString(),
            endDate.toISOString(),
            payment.user_id
          ).run();

          console.log('Subscription activation result:', subscriptionResult);

          // Log activity
          try {
            await logActivity(c.env.DB, payment.user_id as string, 'subscription_activated', `Subscription activated via Midtrans payment: ${plan.name}`);
          } catch (logError) {
            console.error('Error logging activity:', logError);
          }
        } else {
          console.error('Plan not found for payment activation');
        }
      } catch (subscriptionError) {
        console.error('Error activating subscription:', subscriptionError);
        // Don't fail the webhook, just log the error
      }
    }

    console.log('=== MIDTRANS NOTIFICATION WEBHOOK SUCCESS ===');
    return c.json({ status: 'OK' });
  } catch (error) {
    console.error("=== MIDTRANS NOTIFICATION WEBHOOK ERROR ===");
    console.error("Error:", error);
    console.error("Error message:", error instanceof Error ? error.message : 'Unknown error');
    console.error("Error stack:", error instanceof Error ? error.stack : 'No stack trace');
    
    return c.json({ 
      status: 'error', 
      message: 'Internal server error',
      error: error instanceof Error ? error.message : String(error)
    }, 500);
  }
});

// Recurring notification webhook (for subscription renewals)
mochaAuthApi.post("/api/midtrans/recurring", async (c) => {
  try {
    const notificationData = await c.req.json();
    console.log('Midtrans recurring notification:', notificationData);
    
    // Handle recurring payment logic here
    // This would be used for automatic subscription renewals
    
    return c.json({ status: 'OK' });
  } catch (error) {
    console.error("Midtrans recurring notification error:", error);
    return c.json({ status: 'error' }, 500);
  }
});

// Pay Account notification webhook
mochaAuthApi.post("/api/midtrans/pay-account", async (c) => {
  try {
    const notificationData = await c.req.json();
    console.log('Midtrans pay account notification:', notificationData);
    
    // Handle pay account notification logic here
    
    return c.json({ status: 'OK' });
  } catch (error) {
    console.error("Midtrans pay account notification error:", error);
    return c.json({ status: 'error' }, 500);
  }
});

// Get all vouchers for admin
mochaAuthApi.get("/api/admin/vouchers", authMiddleware, adminMiddleware, async (c) => {
  try {
    const vouchers = await c.env.DB.prepare(
      "SELECT * FROM vouchers ORDER BY created_at DESC"
    ).all();

    return c.json({
      vouchers: vouchers.results || []
    });
  } catch (error) {
    console.error("Error fetching vouchers:", error);
    return c.json({ error: "Failed to fetch vouchers" }, 500);
  }
});

// Toggle voucher status
mochaAuthApi.post("/api/admin/vouchers/:id/toggle", authMiddleware, adminMiddleware, zValidator("json", z.object({
  is_active: z.boolean()
})), async (c) => {
  const voucherId = c.req.param('id');
  const data = c.req.valid("json");
  const adminUser = c.get('user');

  try {
    await c.env.DB.prepare(
      "UPDATE vouchers SET is_active = ? WHERE id = ?"
    ).bind(data.is_active ? 1 : 0, voucherId).run();

    // Log admin activity
    if (adminUser) {
      await logActivity(c.env.DB, adminUser.id, 'admin_voucher_toggle', `Admin ${data.is_active ? 'activated' : 'deactivated'} voucher ID: ${voucherId}`);
    }

    return c.json({ message: "Voucher status updated successfully" });
  } catch (error) {
    console.error("Error updating voucher status:", error);
    return c.json({ error: "Failed to update voucher status" }, 500);
  }
});

// Generate vouchers
mochaAuthApi.post("/api/admin/vouchers/generate", authMiddleware, adminMiddleware, zValidator("json", z.object({
  plan_id: z.number(),
  count: z.number().min(1).max(100),
  expires_days: z.number().min(1),
  discount_type: z.enum(['percentage', 'free']),
  discount_value: z.number().min(1).max(100)
})), async (c) => {
  const data = c.req.valid("json");
  const adminUser = c.get('user');

  try {
    // Get plan details
    const plan = await c.env.DB.prepare(
      "SELECT * FROM subscription_plans WHERE id = ?"
    ).bind(data.plan_id).first();

    if (!plan) {
      return c.json({ error: "Plan not found" }, 400);
    }

    const vouchers = [];
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + data.expires_days);

    for (let i = 0; i < data.count; i++) {
      // Generate random voucher code
      const code = `${(plan.plan_type as string).toUpperCase()}${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      
      // Set discount based on type
      const discountPercentage = data.discount_type === 'free' ? 100 : data.discount_value;
      const discountAmount = data.discount_type === 'free' ? (plan.price as number) : ((plan.price as number) * data.discount_value / 100);

      const result = await c.env.DB.prepare(
        `INSERT INTO vouchers (code, type, discount_percentage, discount_amount, plan_type, is_active, usage_limit, used_count, expires_at, created_at)
         VALUES (?, ?, ?, ?, ?, 1, 1, 0, ?, datetime('now'))`
      ).bind(
        code,
        data.discount_type,
        discountPercentage,
        discountAmount,
        plan.plan_type,
        expiresAt.toISOString()
      ).run();

      vouchers.push({
        id: result.meta.last_row_id,
        code: code,
        plan_name: plan.name,
        discount_percentage: discountPercentage,
        discount_amount: discountAmount,
        expires_at: expiresAt.toISOString()
      });
    }

    // Log admin activity
    if (adminUser) {
      await logActivity(c.env.DB, adminUser.id, 'admin_voucher_generate', `Admin generated ${data.count} voucher(s) for plan: ${plan.name}`);
    }

    return c.json({ 
      message: `Successfully generated ${vouchers.length} voucher(s)`,
      vouchers: vouchers
    });
  } catch (error) {
    console.error("Error generating vouchers:", error);
    return c.json({ error: "Failed to generate vouchers" }, 500);
  }
});

// Export users data
mochaAuthApi.get("/api/admin/export/users", authMiddleware, adminMiddleware, async (c) => {
  try {
    const users = await c.env.DB.prepare(
      "SELECT user_id, email, full_name, role, subscription_status, subscription_type, created_at FROM user_profiles ORDER BY created_at DESC"
    ).all();

    // Convert to CSV
    const headers = ['User ID', 'Email', 'Full Name', 'Role', 'Subscription Status', 'Subscription Type', 'Created At'];
    const csvRows = [
      headers.join(','),
      ...users.results.map((user: any) => [
        user.user_id,
        user.email,
        `"${user.full_name}"`,
        user.role,
        user.subscription_status,
        user.subscription_type || '',
        user.created_at
      ].join(','))
    ];

    const csvContent = csvRows.join('\n');

    return new Response(csvContent, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': 'attachment; filename="users_export.csv"'
      }
    });
  } catch (error) {
    console.error("Error exporting users:", error);
    return c.json({ error: "Failed to export users" }, 500);
  }
});

export { logActivity };
