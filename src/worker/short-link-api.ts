import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { authMiddleware } from "@getmocha/users-service/backend";
import { logActivity } from "./mocha-auth-api";

const ShortLinkCreateSchema = z.object({
  original_url: z.string().url("Invalid URL format"),
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(500).optional(),
  custom_code: z.string().min(3).max(20).regex(/^[a-zA-Z0-9-_]+$/, "Custom code can only contain letters, numbers, hyphens and underscores").optional(),
  expires_at: z.string().optional(),
});

const ShortLinkUpdateSchema = z.object({
  title: z.string().max(200).optional(),
  description: z.string().max(500).optional(),
  is_active: z.boolean().optional(),
  expires_at: z.string().optional().nullable(),
}).transform((data) => ({
  ...data,
  title: data.title === '' ? undefined : data.title,
  description: data.description === '' ? undefined : data.description,
  expires_at: data.expires_at === '' ? null : data.expires_at,
}));

function generateShortCode(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

async function isShortCodeAvailable(db: D1Database, code: string): Promise<boolean> {
  const existing = await db.prepare("SELECT id FROM short_links WHERE short_code = ?").bind(code).first();
  return !existing;
}

function extractDomain(url: string): string {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname;
  } catch {
    return 'Unknown';
  }
}

export const shortLinkApi = new Hono<{ Bindings: Env }>();

// Create short link
shortLinkApi.post("/short-links", authMiddleware, zValidator("json", ShortLinkCreateSchema), async (c) => {
  const data = c.req.valid("json");
  const user = c.get("user");
  
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  
  try {
    let shortCode = data.custom_code;
    
    // If custom code provided, check availability
    if (shortCode) {
      const isAvailable = await isShortCodeAvailable(c.env.DB, shortCode);
      if (!isAvailable) {
        return c.json({ error: "Custom code already exists" }, 400);
      }
    } else {
      // Generate random code and ensure uniqueness
      let attempts = 0;
      do {
        shortCode = generateShortCode();
        attempts++;
        if (attempts > 10) {
          return c.json({ error: "Failed to generate unique short code" }, 500);
        }
      } while (!(await isShortCodeAvailable(c.env.DB, shortCode)));
    }

    // Insert short link
    const result = await c.env.DB.prepare(
      `INSERT INTO short_links (user_id, original_url, short_code, title, description, expires_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`
    ).bind(
      user.id,
      data.original_url,
      shortCode,
      data.title || null,
      data.description || null,
      data.expires_at || null
    ).run();

    if (!result.success) {
      return c.json({ error: "Failed to create short link" }, 500);
    }

    // Log activity
    await logActivity(c.env.DB, user.id, 'short_link_create', `Created short link: ${shortCode} -> ${data.original_url}`);

    const shortUrl = `https://${c.req.header('host') || 'edutools.id'}/s/${shortCode}`;

    return c.json({ 
      id: result.meta.last_row_id,
      short_code: shortCode,
      short_url: shortUrl,
      original_url: data.original_url,
      message: "Short link created successfully" 
    });
  } catch (error) {
    console.error("Error creating short link:", error);
    return c.json({ error: "Failed to create short link" }, 500);
  }
});

// Get user's short links
shortLinkApi.get("/short-links", authMiddleware, async (c) => {
  const user = c.get("user");
  
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  
  try {
    const links = await c.env.DB.prepare(
      "SELECT * FROM short_links WHERE user_id = ? ORDER BY created_at DESC"
    ).bind(user.id).all();

    const linksWithStats = await Promise.all(
      (links.results || []).map(async (link: any) => {
        const clicksToday = await c.env.DB.prepare(
          "SELECT COUNT(*) as count FROM short_link_clicks WHERE short_link_id = ? AND date(clicked_at) = date('now')"
        ).bind(link.id).first();

        const clicksThisWeek = await c.env.DB.prepare(
          "SELECT COUNT(*) as count FROM short_link_clicks WHERE short_link_id = ? AND clicked_at >= date('now', '-7 days')"
        ).bind(link.id).first();

        return {
          ...link,
          domain: extractDomain(String(link.original_url)),
          short_url: `https://${c.req.header('host') || 'edutools.id'}/s/${String(link.short_code)}`,
          clicks_today: clicksToday?.count || 0,
          clicks_this_week: clicksThisWeek?.count || 0,
        };
      })
    );

    return c.json({ links: linksWithStats });
  } catch (error) {
    console.error("Error fetching short links:", error);
    return c.json({ error: "Failed to fetch short links" }, 500);
  }
});

// Get short link details
shortLinkApi.get("/short-links/:id", authMiddleware, async (c) => {
  const id = parseInt(c.req.param("id"));
  const user = c.get("user");
  
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  
  try {
    const link = await c.env.DB.prepare(
      "SELECT * FROM short_links WHERE id = ? AND user_id = ?"
    ).bind(id, user.id).first();

    if (!link) {
      return c.json({ error: "Short link not found" }, 404);
    }

    // Get click statistics
    const clickStats = await c.env.DB.prepare(`
      SELECT 
        COUNT(*) as total_clicks,
        COUNT(CASE WHEN date(clicked_at) = date('now') THEN 1 END) as clicks_today,
        COUNT(CASE WHEN clicked_at >= date('now', '-7 days') THEN 1 END) as clicks_this_week,
        COUNT(CASE WHEN clicked_at >= date('now', '-30 days') THEN 1 END) as clicks_this_month
      FROM short_link_clicks 
      WHERE short_link_id = ?
    `).bind(id).first();

    // Get recent clicks
    const recentClicks = await c.env.DB.prepare(
      "SELECT * FROM short_link_clicks WHERE short_link_id = ? ORDER BY clicked_at DESC LIMIT 10"
    ).bind(id).all();

    // Get daily clicks for chart (last 30 days)
    const dailyClicks = await c.env.DB.prepare(`
      SELECT 
        date(clicked_at) as click_date,
        COUNT(*) as clicks
      FROM short_link_clicks 
      WHERE short_link_id = ? AND clicked_at >= date('now', '-30 days')
      GROUP BY date(clicked_at)
      ORDER BY click_date DESC
    `).bind(id).all();

    return c.json({
      link: {
        ...link,
        domain: extractDomain(String(link.original_url)),
        short_url: `https://${c.req.header('host') || 'edutools.id'}/s/${String(link.short_code)}`,
      },
      stats: clickStats,
      recent_clicks: recentClicks.results,
      daily_clicks: dailyClicks.results,
    });
  } catch (error) {
    console.error("Error fetching short link details:", error);
    return c.json({ error: "Failed to fetch short link details" }, 500);
  }
});

// Update short link
shortLinkApi.patch("/short-links/:id", authMiddleware, zValidator("json", ShortLinkUpdateSchema), async (c) => {
  const id = parseInt(c.req.param("id"));
  const data = c.req.valid("json");
  const user = c.get("user");
  
  console.log("=== SHORT LINK UPDATE START ===");
  console.log("Short Link ID:", id);
  console.log("User ID:", user?.id);
  console.log("Update data:", data);
  
  if (!user) {
    console.log("ERROR: User not found");
    return c.json({ error: "User not found" }, 401);
  }
  
  try {
    // First check if the short link exists and belongs to the user
    const existingLink = await c.env.DB.prepare(
      "SELECT * FROM short_links WHERE id = ? AND user_id = ?"
    ).bind(id, user.id).first();
    
    console.log("Existing link found:", existingLink ? "yes" : "no");
    
    if (!existingLink) {
      console.log("ERROR: Short link not found or access denied");
      return c.json({ error: "Short link not found or access denied" }, 404);
    }
    
    const updates = [];
    const values = [];
    
    if (data.title !== undefined) {
      updates.push("title = ?");
      values.push(data.title || null);
      console.log("Adding title update:", data.title);
    }
    
    if (data.description !== undefined) {
      updates.push("description = ?");
      values.push(data.description || null);
      console.log("Adding description update:", data.description);
    }
    
    if (data.is_active !== undefined) {
      updates.push("is_active = ?");
      values.push(data.is_active ? 1 : 0);
      console.log("Adding is_active update:", data.is_active);
    }
    
    if (data.expires_at !== undefined) {
      updates.push("expires_at = ?");
      values.push(data.expires_at || null);
      console.log("Adding expires_at update:", data.expires_at);
    }
    
    if (updates.length === 0) {
      console.log("ERROR: No updates provided");
      return c.json({ error: "No updates provided" }, 400);
    }
    
    updates.push("updated_at = datetime('now')");
    values.push(id);
    values.push(user.id);
    
    const updateQuery = `UPDATE short_links SET ${updates.join(", ")} WHERE id = ? AND user_id = ?`;
    console.log("Update query:", updateQuery);
    console.log("Update values:", values);
    
    const result = await c.env.DB.prepare(updateQuery).bind(...values).run();
    
    console.log("Update result:", result);
    
    if (!result.success) {
      console.log("ERROR: Database update failed");
      return c.json({ error: "Database update failed" }, 500);
    }
    
    if (result.meta.changes === 0) {
      console.log("ERROR: No rows were updated");
      return c.json({ error: "Short link not found or no changes made" }, 404);
    }

    // Log activity
    try {
      await logActivity(c.env.DB, user.id, 'short_link_update', `Updated short link (ID: ${id})`);
    } catch (logError) {
      console.log("Activity logging failed:", logError);
    }

    console.log("=== SHORT LINK UPDATE SUCCESS ===");
    return c.json({ 
      message: "Short link updated successfully",
      updated_fields: Object.keys(data),
      changes: result.meta.changes
    });
  } catch (error) {
    console.error("=== SHORT LINK UPDATE ERROR ===");
    console.error("Error updating short link:", error);
    console.error("Error details:", error instanceof Error ? error.message : String(error));
    return c.json({ 
      error: "Failed to update short link",
      details: error instanceof Error ? error.message : String(error)
    }, 500);
  }
});

// Delete short link
shortLinkApi.delete("/short-links/:id", authMiddleware, async (c) => {
  const id = parseInt(c.req.param("id"));
  const user = c.get("user");
  
  if (!user) {
    return c.json({ error: "User not found" }, 401);
  }
  
  try {
    // Get short link info for logging
    const link = await c.env.DB.prepare(
      "SELECT short_code FROM short_links WHERE id = ? AND user_id = ?"
    ).bind(id, user.id).first();

    if (!link) {
      return c.json({ error: "Short link not found or access denied" }, 404);
    }

    // Delete clicks first (foreign key constraint)
    await c.env.DB.prepare("DELETE FROM short_link_clicks WHERE short_link_id = ?").bind(id).run();
    
    // Delete short link
    const result = await c.env.DB.prepare(
      "DELETE FROM short_links WHERE id = ? AND user_id = ?"
    ).bind(id, user.id).run();
    
    if (!result.success || result.meta.changes === 0) {
      return c.json({ error: "Short link not found or access denied" }, 404);
    }

    // Log activity
    await logActivity(c.env.DB, user.id, 'short_link_delete', `Deleted short link: ${String(link.short_code)}`);

    return c.json({ message: "Short link deleted successfully" });
  } catch (error) {
    console.error("Error deleting short link:", error);
    return c.json({ error: "Failed to delete short link" }, 500);
  }
});

// Get short link stats (public endpoint for QR codes, etc.)
shortLinkApi.get("/s/:code/stats", async (c) => {
  const code = c.req.param("code");
  
  try {
    const link = await c.env.DB.prepare(
      "SELECT id, title, original_url, click_count, created_at FROM short_links WHERE short_code = ? AND is_active = 1"
    ).bind(code).first();

    if (!link) {
      return c.json({ error: "Short link not found" }, 404);
    }

    return c.json({
      title: link.title,
      original_url: link.original_url,
      click_count: link.click_count,
      created_at: link.created_at,
      short_url: `https://${c.req.header('host') || 'edutools.id'}/s/${code}`,
    });
  } catch (error) {
    console.error("Error fetching short link stats:", error);
    return c.json({ error: "Failed to fetch stats" }, 500);
  }
});

// QR Code endpoint for short links
shortLinkApi.get("/s/:code/qr", async (c) => {
  const code = c.req.param("code");
  
  try {
    const link = await c.env.DB.prepare(
      "SELECT * FROM short_links WHERE short_code = ? AND is_active = 1"
    ).bind(code).first();

    if (!link) {
      return c.html(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Link Not Found - EduTools Pro</title>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <style>
            body { font-family: Inter, sans-serif; text-align: center; padding: 50px; background: #f9fafb; }
            .container { max-width: 500px; margin: 0 auto; background: white; padding: 40px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
            .logo { width: 64px; height: 64px; margin: 0 auto 20px; }
            h1 { color: #374151; margin-bottom: 10px; }
            p { color: #6b7280; margin-bottom: 30px; }
            .btn { background: #8b5cf6; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; display: inline-block; }
          </style>
        </head>
        <body>
          <div class="container">
            <img src="https://mocha-cdn.com/019983f8-82fb-7d7a-a582-846ef24871c1/logo-edutools-pro.png" alt="EduTools Pro" class="logo">
            <h1>Link Not Found</h1>
            <p>The short link you're looking for doesn't exist or has been disabled.</p>
            <a href="https://edutools.id" class="btn">Go to EduTools Pro</a>
          </div>
        </body>
        </html>
      `, 404);
    }

    // Check if expired
    if (link.expires_at && new Date(link.expires_at as string) < new Date()) {
      return c.html(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Link Expired - EduTools Pro</title>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <style>
            body { font-family: Inter, sans-serif; text-align: center; padding: 50px; background: #f9fafb; }
            .container { max-width: 500px; margin: 0 auto; background: white; padding: 40px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
            .logo { width: 64px; height: 64px; margin: 0 auto 20px; }
            h1 { color: #374151; margin-bottom: 10px; }
            p { color: #6b7280; margin-bottom: 30px; }
            .btn { background: #8b5cf6; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; display: inline-block; }
          </style>
        </head>
        <body>
          <div class="container">
            <img src="https://mocha-cdn.com/019983f8-82fb-7d7a-a582-846ef24871c1/logo-edutools-pro.png" alt="EduTools Pro" class="logo">
            <h1>Link Expired</h1>
            <p>This short link has expired and is no longer available.</p>
            <a href="https://edutools.id" class="btn">Go to EduTools Pro</a>
          </div>
        </body>
        </html>
      `, 410);
    }

    // Log click
    const ipAddress = c.req.header('CF-Connecting-IP') || c.req.header('X-Forwarded-For') || 'unknown';
    const userAgent = c.req.header('User-Agent') || 'unknown';
    const referer = c.req.header('Referer') || null;

    await c.env.DB.prepare(
      `INSERT INTO short_link_clicks (short_link_id, ip_address, user_agent, referer, clicked_at)
       VALUES (?, ?, ?, ?, datetime('now'))`
    ).bind(link.id, ipAddress, userAgent, referer).run();

    // Update click count
    await c.env.DB.prepare(
      "UPDATE short_links SET click_count = click_count + 1, updated_at = datetime('now') WHERE id = ?"
    ).bind(link.id).run();

    // Redirect to original URL
    const originalUrl = link.original_url as string;
    return c.redirect(originalUrl, 302);
  } catch (error) {
    console.error("Error handling redirect:", error);
    return c.html(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Error - EduTools Pro</title>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <style>
          body { font-family: Inter, sans-serif; text-align: center; padding: 50px; background: #f9fafb; }
          .container { max-width: 500px; margin: 0 auto; background: white; padding: 40px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
          .logo { width: 64px; height: 64px; margin: 0 auto 20px; }
          h1 { color: #374151; margin-bottom: 10px; }
          p { color: #6b7280; margin-bottom: 30px; }
          .btn { background: #8b5cf6; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; display: inline-block; }
        </style>
      </head>
      <body>
        <div class="container">
          <img src="https://mocha-cdn.com/019983f8-82fb-7d7a-a582-846ef24871c1/logo-edutools-pro.png" alt="EduTools Pro" class="logo">
          <h1>Something went wrong</h1>
          <p>We encountered an error while processing your request.</p>
          <a href="https://edutools.id" class="btn">Go to EduTools Pro</a>
        </div>
      </body>
      </html>
    `, 500);
  }
});
