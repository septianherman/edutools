import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { Button } from '@/react-app/components/ui/button';
import { useAuth } from '@/react-app/contexts/MochaAuthContext';

export default function PaymentCallback() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, refreshProfile } = useAuth();
  const [status, setStatus] = useState<'loading' | 'success' | 'failed'>('loading');
  const [message, setMessage] = useState('Processing payment...');

  useEffect(() => {
    const orderId = searchParams.get('order_id');
    const statusCode = searchParams.get('status_code');
    const transactionStatus = searchParams.get('transaction_status');
    
    // Get additional Midtrans callback parameters
    const status = searchParams.get('status');
    const finish = searchParams.get('finish');
    
    console.log('=== PAYMENT CALLBACK PAGE LOADED ===');
    console.log('All URL params:', Object.fromEntries(searchParams.entries()));

    if (!orderId) {
      console.log('ERROR: No order_id in callback URL');
      setStatus('failed');
      setMessage('Invalid payment callback - missing order ID');
      return;
    }

    // Determine transaction status from URL parameters
    let finalTransactionStatus = transactionStatus;
    
    // If transaction_status is not provided, try to determine from other params
    if (!finalTransactionStatus) {
      if (status === 'success' || finish === 'true') {
        finalTransactionStatus = 'settlement';
      } else if (status === 'failure' || status === 'error') {
        finalTransactionStatus = 'cancel';
      }
    }
    
    console.log('Final transaction status determined:', finalTransactionStatus);

    verifyPayment(orderId, statusCode, finalTransactionStatus);
  }, [searchParams]);

  const verifyPayment = async (orderId: string, statusCode: string | null, transactionStatus: string | null) => {
    console.log('=== PAYMENT CALLBACK VERIFICATION START ===');
    console.log('Order ID:', orderId);
    console.log('Status Code:', statusCode);
    console.log('Transaction Status:', transactionStatus);
    
    try {
      const requestBody = {
        order_id: orderId,
        status_code: statusCode,
        transaction_status: transactionStatus
      };
      
      console.log('Sending verification request:', requestBody);
      
      const response = await fetch('/api/payments/verify', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        credentials: 'include', // Include cookies for potential session restoration
        body: JSON.stringify(requestBody)
      });

      console.log('Verification response status:', response.status);
      
      const data = await response.json();
      console.log('Verification response data:', data);

      if (response.ok && data.success) {
        console.log('Payment verification successful');
        setStatus('success');
        setMessage('Payment successful! Your subscription has been activated.');
        
        // Try to refresh profile, but don't fail if it doesn't work (user might not be logged in)
        try {
          if (user) {
            await refreshProfile();
          } else {
            console.log('User not logged in during callback, skipping profile refresh');
          }
        } catch (profileError) {
          console.log('Profile refresh failed (might not be logged in):', profileError);
          // Still show success, user can login later to see their subscription
        }
      } else {
        console.log('Payment verification failed:', data);
        setStatus('failed');
        setMessage(data.message || data.details || 'Payment verification failed');
      }
    } catch (error) {
      console.error('Payment verification error:', error);
      setStatus('failed');
      setMessage('Network error during payment verification');
    }
    
    console.log('=== PAYMENT CALLBACK VERIFICATION END ===');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-pink-500/10 flex items-center justify-center">
      <Card className="max-w-md w-full text-center">
        <CardHeader>
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 ${
            status === 'loading' 
              ? 'bg-gradient-to-r from-blue-600 to-purple-600'
              : status === 'success'
              ? 'bg-gradient-to-r from-green-600 to-emerald-600'
              : 'bg-gradient-to-r from-red-600 to-pink-600'
          }`}>
            {status === 'loading' && <Loader2 className="h-8 w-8 text-white animate-spin" />}
            {status === 'success' && <CheckCircle className="h-8 w-8 text-white" />}
            {status === 'failed' && <XCircle className="h-8 w-8 text-white" />}
          </div>
          <CardTitle className={`text-2xl ${
            status === 'success' ? 'text-green-700' :
            status === 'failed' ? 'text-red-700' : 'text-blue-700'
          }`}>
            {status === 'loading' && 'Processing Payment'}
            {status === 'success' && 'Payment Successful'}
            {status === 'failed' && 'Payment Failed'}
          </CardTitle>
          <CardDescription>
            {message}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {status === 'success' && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <p className="text-sm text-green-700">
                  Selamat! Pembayaran berhasil dan langganan Anda telah aktif. 
                  {user ? ' Anda sekarang memiliki akses penuh ke semua fitur premium.' : ' Silakan login untuk mengakses fitur premium Anda.'}
                </p>
              </div>
            )}
            
            {status === 'failed' && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-sm text-red-700">
                  Pembayaran gagal atau dibatalkan. Silakan coba lagi atau hubungi customer service.
                </p>
              </div>
            )}

            <div className="flex gap-2 justify-center">
              <Button
                onClick={() => navigate(user ? '/dashboard' : '/')}
                className={status === 'success' 
                  ? 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700'
                  : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700'
                }
              >
                {status === 'success' ? (user ? 'Ke Dashboard' : 'Login untuk Akses Premium') : 'Kembali'}
              </Button>
              
              {status === 'failed' && (
                <Button 
                  variant="outline" 
                  onClick={() => navigate('/subscription')}
                >
                  Coba Lagi
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
