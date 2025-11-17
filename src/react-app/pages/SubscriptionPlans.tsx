import { useState, useEffect } from 'react';
import { CreditCard, Check, Star, Gift, AlertCircle, Loader2, Crown } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { Button } from '@/react-app/components/ui/button';
import { Input } from '@/react-app/components/ui/input';
import { useAuth } from '@/react-app/contexts/MochaAuthContext';
import { useNavigate } from 'react-router';

interface SubscriptionPlan {
  id: number;
  name: string;
  description?: string;
  plan_type: string;
  duration_months: number;
  price: number;
  currency: string;
  features?: string;
  custom_menu?: string;
  is_active: boolean;
  is_featured: boolean;
  sort_order: number;
}

export default function SubscriptionPlans() {
  const { user, profile, hasSubscription, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [voucherCode, setVoucherCode] = useState('');
  const [voucherLoading, setVoucherLoading] = useState(false);
  const [voucherMessage, setVoucherMessage] = useState('');
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [paymentLoading, setPaymentLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
    fetchPlans();
  }, [user]);

  const fetchPlans = async () => {
    try {
      const response = await fetch('/api/subscription-plans');
      if (response.ok) {
        const data = await response.json();
        setPlans(data.plans || []);
      }
    } catch (error) {
      console.error('Failed to fetch plans:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVoucherActivation = async () => {
    if (!voucherCode.trim()) {
      setVoucherMessage('Please enter a voucher code');
      return;
    }

    setVoucherLoading(true);
    setVoucherMessage('');

    try {
      const response = await fetch('/api/vouchers/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: voucherCode.trim() })
      });

      if (response.ok) {
        const data = await response.json();
        setVoucherMessage('Voucher applied successfully! Activating subscription...');
        
        // Activate subscription based on voucher
        const activationResponse = await fetch('/api/vouchers/activate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ voucher_id: data.voucher.id })
        });

        if (activationResponse.ok) {
          setVoucherMessage('Subscription activated successfully!');
          await refreshProfile();
          setVoucherCode('');
          setTimeout(() => navigate('/dashboard'), 2000);
        } else {
          setVoucherMessage('Voucher valid but activation failed. Please contact support.');
        }
      } else {
        const errorData = await response.json();
        setVoucherMessage(errorData.error || 'Invalid voucher code');
      }
    } catch (error) {
      console.error('Voucher error:', error);
      setVoucherMessage('Network error. Please try again.');
    } finally {
      setVoucherLoading(false);
    }
  };

  const handleSubscribe = async (plan: SubscriptionPlan) => {
    setSelectedPlan(plan);
    setPaymentLoading(true);

    try {
      console.log('Creating payment for plan:', plan);
      
      // Handle free trial plans - activate immediately without payment
      if (plan.price === 0) {
        console.log('Free trial plan detected, activating directly...');
        
        try {
          // Calculate subscription dates
          const startDate = new Date();
          const endDate = new Date();
          let subscriptionType = 'trial';
          
          endDate.setMonth(endDate.getMonth() + plan.duration_months);

          // Activate subscription directly
          const response = await fetch('/api/users/profile', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              subscription_status: 'active',
              subscription_type: subscriptionType,
              subscription_start_date: startDate.toISOString(),
              subscription_end_date: endDate.toISOString()
            })
          });

          if (response.ok) {
            await refreshProfile();
            alert('Trial gratis berhasil diaktifkan! Selamat menikmati EduTools Pro selama 1 bulan.');
            setTimeout(() => navigate('/dashboard'), 1500);
          } else {
            alert('Gagal mengaktifkan trial. Silakan coba lagi.');
          }
        } catch (error) {
          console.error('Trial activation error:', error);
          alert('Gagal mengaktifkan trial. Silakan coba lagi.');
        }
        
        setPaymentLoading(false);
        setSelectedPlan(null);
        return;
      }
      
      // Handle free trial plans - activate immediately without payment
      if (plan.price === 0) {
        console.log('Free trial plan detected, activating directly...');
        
        try {
          // Calculate subscription dates
          const startDate = new Date();
          const endDate = new Date();
          let subscriptionType = 'trial';
          
          endDate.setMonth(endDate.getMonth() + plan.duration_months);

          // Activate subscription directly
          const response = await fetch('/api/users/profile', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              subscription_status: 'active',
              subscription_type: subscriptionType,
              subscription_start_date: startDate.toISOString(),
              subscription_end_date: endDate.toISOString()
            })
          });

          if (response.ok) {
            await refreshProfile();
            alert('Trial gratis berhasil diaktifkan! Selamat menikmati EduTools Pro selama 1 bulan.');
            setTimeout(() => navigate('/dashboard'), 1500);
          } else {
            alert('Gagal mengaktifkan trial. Silakan coba lagi.');
          }
        } catch (error) {
          console.error('Trial activation error:', error);
          alert('Gagal mengaktifkan trial. Silakan coba lagi.');
        }
        
        setPaymentLoading(false);
        setSelectedPlan(null);
        return;
      }
      
      // Create payment with Midtrans (fee admin will be added on backend)
      const response = await fetch('/api/payments/create', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          plan_id: plan.id,
          amount: plan.price,
          currency: plan.currency
        })
      });

      console.log('Payment response status:', response.status);

      if (response.ok) {
        const data = await response.json();
        console.log('Payment response data:', data);
        
        // Redirect to Midtrans payment page
        if (data.payment_url) {
          console.log('Redirecting to payment URL:', data.payment_url);
          window.location.href = data.payment_url;
        } else {
          console.error('No payment URL in response');
          alert('Payment initialization failed. Please try again.');
        }
      } else {
        const errorText = await response.text();
        console.error('Payment error response:', errorText);
        
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch (e) {
          errorData = { error: errorText };
        }
        
        alert(errorData.error || errorData.details || 'Failed to create payment');
      }
    } catch (error) {
      console.error('Payment network error:', error);
      alert('Network error. Please try again.');
    } finally {
      setPaymentLoading(false);
      setSelectedPlan(null);
    }
  };

  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: currency
    }).format(price);
  };

  const ADMIN_FEE = 5000;
  
  const getTotalPrice = (planPrice: number) => {
    // No admin fee for free trial plans
    if (planPrice === 0) return 0;
    return planPrice + ADMIN_FEE;
  };

  const getDurationText = (months: number) => {
    if (months === 1) return 'per bulan';
    if (months === 3) return 'per 3 bulan';
    if (months === 12) return 'per tahun';
    return `per ${months} bulan`;
  };

  if (!user) {
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-pink-500/10 flex items-center justify-center">
        <Card className="w-96">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin" />
              Loading Subscription Plans...
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="w-full bg-muted rounded-full h-2">
              <div className="bg-primary h-2 rounded-full animate-pulse" style={{ width: '60%' }}></div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-pink-500/10">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-lg">ET</span>
            </div>
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-700 to-purple-700 bg-clip-text text-transparent mb-4">
            Paket Langganan
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Pilih paket yang sesuai dengan kebutuhan Anda dan nikmati akses penuh ke semua fitur EduTools Pro
          </p>
        </div>

        {/* Current Subscription Status */}
        {hasSubscription() && (
          <Card className="max-w-2xl mx-auto mb-8 border-2 border-green-200 bg-gradient-to-br from-green-50 to-emerald-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-700">
                <Crown className="h-5 w-5" />
                Status Langganan Aktif
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p className="text-green-700">
                  <strong>Tipe:</strong> {profile?.subscription_type || 'Premium'}
                </p>
                <p className="text-green-700">
                  <strong>Berakhir:</strong> {profile?.subscription_end_date ? 
                    new Date(profile.subscription_end_date).toLocaleDateString('id-ID') : 'Tidak diketahui'}
                </p>
                <p className="text-sm text-green-600">
                  Anda memiliki akses penuh ke semua fitur premium
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Voucher Activation */}
        <Card className="max-w-2xl mx-auto mb-8 border-2 border-orange-200 bg-gradient-to-br from-orange-50 to-yellow-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-700">
              <Gift className="h-5 w-5" />
              Aktivasi dengan Voucher
            </CardTitle>
            <CardDescription>
              Punya kode voucher? Masukkan di sini untuk mengaktifkan langganan
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex gap-3">
                <Input
                  placeholder="Masukkan kode voucher"
                  value={voucherCode}
                  onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                  className="flex-1 border-orange-200 focus:border-orange-400"
                />
                <Button
                  onClick={handleVoucherActivation}
                  disabled={voucherLoading || !voucherCode.trim()}
                  className="bg-gradient-to-r from-orange-600 to-yellow-600 hover:from-orange-700 hover:to-yellow-700"
                >
                  {voucherLoading ? 'Mengaktifkan...' : 'Aktivasi'}
                </Button>
              </div>
              
              {voucherMessage && (
                <div className={`flex items-center gap-2 p-3 rounded-lg ${
                  voucherMessage.includes('successfully') || voucherMessage.includes('activated')
                    ? 'bg-green-50 border border-green-200'
                    : 'bg-red-50 border border-red-200'
                }`}>
                  <AlertCircle className={`h-4 w-4 ${
                    voucherMessage.includes('successfully') || voucherMessage.includes('activated')
                      ? 'text-green-600' 
                      : 'text-red-600'
                  }`} />
                  <p className={`text-sm ${
                    voucherMessage.includes('successfully') || voucherMessage.includes('activated')
                      ? 'text-green-700' 
                      : 'text-red-700'
                  }`}>
                    {voucherMessage}
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Subscription Plans */}
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-8 text-gray-800">
            Paket Langganan yang Tersedia
          </h2>
          
          {plans.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <CreditCard className="mx-auto h-16 w-16 text-muted-foreground/50 mb-4" />
                <CardTitle className="mb-2">Belum Ada Paket Tersedia</CardTitle>
                <CardDescription>
                  Paket langganan sedang dalam persiapan. Silakan cek kembali nanti.
                </CardDescription>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {plans
                .sort((a, b) => a.sort_order - b.sort_order)
                .map((plan) => (
                  <Card
                    key={plan.id}
                    className={`relative border-2 transition-all duration-300 hover:scale-105 hover:shadow-xl ${
                      plan.price === 0
                        ? 'border-green-400 bg-gradient-to-br from-green-50 to-emerald-50'
                        : plan.is_featured 
                          ? 'border-yellow-400 bg-gradient-to-br from-yellow-50 to-orange-50' 
                          : 'border-gray-200 bg-white hover:border-blue-300'
                    }`}
                  >
                    {plan.price === 0 && (
                      <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                        <span className="bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs px-4 py-1 rounded-full flex items-center gap-1">
                          <Gift className="h-3 w-3" />
                          Trial Gratis
                        </span>
                      </div>
                    )}
                    {plan.is_featured && plan.price > 0 && (
                      <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                        <span className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-xs px-4 py-1 rounded-full flex items-center gap-1">
                          <Star className="h-3 w-3" />
                          Terpopuler
                        </span>
                      </div>
                    )}
                    
                    <CardHeader className="text-center">
                      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 ${
                        plan.price === 0
                          ? 'bg-gradient-to-r from-green-500 to-emerald-500'
                          : plan.is_featured 
                            ? 'bg-gradient-to-r from-yellow-500 to-orange-500' 
                            : 'bg-gradient-to-r from-blue-500 to-purple-500'
                      }`}>
                        {plan.price === 0 ? (
                          <Gift className="h-8 w-8 text-white" />
                        ) : (
                          <CreditCard className="h-8 w-8 text-white" />
                        )}
                      </div>
                      <CardTitle className="text-xl mb-2">{plan.name}</CardTitle>
                      <CardDescription className="mb-4">{plan.description}</CardDescription>
                      
                      <div className="text-center">
                        <div className="space-y-1 mb-2">
                          {plan.price === 0 ? (
                            <div className="text-center">
                              <div className={`text-5xl font-bold ${
                                plan.is_featured ? 'text-green-600' : 'text-blue-600'
                              }`}>
                                GRATIS
                              </div>
                              <div className="text-lg font-semibold text-green-600">
                                Trial 1 Bulan
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="text-sm text-gray-600">
                                Harga Plan: {formatPrice(plan.price, plan.currency)}
                              </div>
                              <div className="text-sm text-gray-600">
                                Biaya Admin: {formatPrice(ADMIN_FEE, plan.currency)}
                              </div>
                              <div className="border-t border-gray-200 pt-1">
                                <div className={`text-4xl font-bold ${
                                  plan.is_featured ? 'text-orange-600' : 'text-blue-600'
                                }`}>
                                  {formatPrice(getTotalPrice(plan.price), plan.currency)}
                                </div>
                                <div className="text-xs text-gray-500">Total Pembayaran</div>
                              </div>
                            </>
                          )}
                        </div>
                        <div className="text-sm text-gray-600">
                          {getDurationText(plan.duration_months)}
                        </div>
                      </div>
                    </CardHeader>
                    
                    <CardContent>
                      {plan.features && (
                        <div className="mb-4">
                          <h4 className="font-medium mb-3 flex items-center gap-2">
                            <Check className="h-4 w-4 text-green-600" />
                            Fitur Termasuk:
                          </h4>
                          <ul className="space-y-2">
                            {JSON.parse(plan.features).map((feature: string, idx: number) => (
                              <li key={idx} className="flex items-center gap-2 text-sm">
                                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                                {feature}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      
                      
                      <Button
                        onClick={() => handleSubscribe(plan)}
                        disabled={paymentLoading && selectedPlan?.id === plan.id}
                        className={`w-full ${
                          plan.price === 0
                            ? 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700'
                            : plan.is_featured 
                              ? 'bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700' 
                              : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700'
                        }`}
                      >
                        {paymentLoading && selectedPlan?.id === plan.id 
                          ? 'Memproses...' 
                          : plan.price === 0 ? 'Aktifkan Trial Gratis' : 'Berlangganan Sekarang'
                        }
                      </Button>
                      
                      <div className="text-center mt-2">
                        {plan.price === 0 ? (
                          <div>
                            <p className="text-sm text-green-600 font-medium">
                              ✅ Langsung aktif tanpa pembayaran
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              Trial otomatis berakhir setelah 1 bulan
                            </p>
                          </div>
                        ) : (
                          <div>
                            <p className="text-sm text-gray-500">
                              *Sudah termasuk biaya admin {formatPrice(ADMIN_FEE, plan.currency)}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              Atau gunakan voucher di atas untuk aktivasi gratis
                            </p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          )}
        </div>

        {/* Back Button */}
        <div className="text-center mt-12">
          <Button
            variant="outline"
            onClick={() => navigate('/dashboard')}
            className="border-gray-300"
          >
            Kembali ke Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}
