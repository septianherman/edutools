import { Shuffle, BarChart3, Brain, Users, User, LogOut, Shield, Activity, Home, Settings, TrendingUp, Clock, FileText, Menu, X, Link2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { Button } from '@/react-app/components/ui/button';
import { useNavigate } from 'react-router';
import { useAuth } from '@/react-app/contexts/MochaAuthContext';
import { useEffect, useState } from 'react';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, profile, logout, hasSubscription, isAdmin } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    // Redirect to landing page if not authenticated
    if (!user) {
      navigate('/');
    }
  }, [user, navigate]);

  if (!user) {
    return null; // Will redirect to landing page
  }

  const quickActions = [
    {
      icon: <Shuffle className="h-6 w-6" />,
      title: "RandomizerPro",
      description: "Alat randomisasi peserta profesional",
      route: "/randomizer/upload",
      gradient: "from-blue-500 to-purple-600",
      requiredSubscription: true
    },
    {
      icon: <Brain className="h-6 w-6" />,
      title: "QuizMaster Pro",
      description: "Platform kuis interaktif real-time",
      route: "/quiz",
      gradient: "from-purple-500 to-pink-600",
      requiredSubscription: true
    },
    {
      icon: <BarChart3 className="h-6 w-6" />,
      title: "Question Analysis",
      description: "Analisis butir soal komprehensif",
      route: "/analysis/upload",
      gradient: "from-green-500 to-teal-600",
      requiredSubscription: true
    },
    {
      icon: <Users className="h-6 w-6" />,
      title: "Assessment Pro",
      description: "Sistem evaluasi berbasis token",
      route: "/assessment",
      gradient: "from-orange-500 to-red-600",
      requiredSubscription: true
    },
    {
      icon: <Link2 className="h-6 w-6" />,
      title: "Short Links",
      description: "URL shortener seperti bit.ly",
      route: "/short-links",
      gradient: "from-cyan-500 to-blue-600",
      requiredSubscription: true
    }
  ];

  const recentActivities = [
    {
      icon: <Shuffle className="h-4 w-4" />,
      title: "RandomizerPro digunakan",
      description: "15 menit yang lalu",
      color: "text-blue-600"
    },
    {
      icon: <Brain className="h-4 w-4" />,
      title: "Quiz baru dibuat",
      description: "2 jam yang lalu",
      color: "text-purple-600"
    },
    {
      icon: <BarChart3 className="h-4 w-4" />,
      title: "Analisis soal selesai",
      description: "1 hari yang lalu",
      color: "text-green-600"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-white/20">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <img 
                src="https://mocha-cdn.com/019983f8-82fb-7d7a-a582-846ef24871c1/logo-edutools-pro.png" 
                alt="EduTools Pro" 
                className="w-10 h-10 object-contain"
              />
              <span className="text-xl md:text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                EduTools Pro
              </span>
            </div>
            
            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-r from-primary to-primary/60 rounded-full flex items-center justify-center overflow-hidden">
                  {user.google_user_data.picture ? (
                    <img 
                      src={user.google_user_data.picture} 
                      alt={user.google_user_data.name || user.email}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="h-4 w-4 text-white" />
                  )}
                </div>
                <span className="text-sm font-medium hidden xl:block">{user.google_user_data.name || user.email}</span>
              </div>
              
              <div className="flex items-center gap-2">
                {isAdmin() && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate('/admin')}
                    className="flex items-center gap-1"
                  >
                    <Shield className="h-3 w-3" />
                    <span className="hidden xl:block">Admin</span>
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/activity')}
                  className="flex items-center gap-1"
                >
                  <Activity className="h-3 w-3" />
                  <span className="hidden xl:block">Activity</span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/subscription')}
                  className="flex items-center gap-1"
                >
                  <Settings className="h-3 w-3" />
                  <span className="hidden xl:block">Subscription</span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={logout}
                  className="flex items-center gap-1"
                >
                  <LogOut className="h-3 w-3" />
                  <span className="hidden xl:block">Logout</span>
                </Button>
              </div>
            </div>
            
            {/* Mobile Menu Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>
          </div>
          
          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="lg:hidden mt-4 border-t border-white/20 pt-4">
              <div className="flex flex-col space-y-3">
                <div className="flex items-center gap-3 p-3 bg-primary/5 rounded-lg">
                  <div className="w-10 h-10 bg-gradient-to-r from-primary to-primary/60 rounded-full flex items-center justify-center overflow-hidden">
                    {user.google_user_data.picture ? (
                      <img 
                        src={user.google_user_data.picture} 
                        alt={user.google_user_data.name || user.email}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="h-5 w-5 text-white" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium">{user.google_user_data.name || user.email}</p>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                  </div>
                </div>
                
                {isAdmin() && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      navigate('/admin');
                      setMobileMenuOpen(false);
                    }}
                    className="flex items-center gap-2 justify-start w-full"
                  >
                    <Shield className="h-4 w-4" />
                    Admin Dashboard
                  </Button>
                )}
                
                <Button
                  variant="outline"
                  onClick={() => {
                    navigate('/activity');
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-2 justify-start w-full"
                >
                  <Activity className="h-4 w-4" />
                  Activity History
                </Button>
                
                <Button
                  variant="outline"
                  onClick={() => {
                    navigate('/subscription');
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-2 justify-start w-full"
                >
                  <Settings className="h-4 w-4" />
                  Subscription Plans
                </Button>
                
                <Button
                  variant="destructive"
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-2 justify-start w-full"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
              </div>
            </div>
          )}
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 bg-gradient-to-r from-primary to-primary/60 rounded-2xl flex items-center justify-center">
              <Home className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Selamat Datang, {user.google_user_data.name?.split(' ')[0] || 'User'}!
              </h1>
              <p className="text-lg text-muted-foreground">
                Dashboard EduTools Pro - Akses semua tools profesional Anda
              </p>
            </div>
          </div>
        </div>

        {/* Subscription Status */}
        <div className="mb-8">
          {hasSubscription() ? (
            <Card className={`border-2 ${
              profile?.subscription_type === 'trial' 
                ? 'border-blue-200 bg-gradient-to-br from-blue-50 to-cyan-50' 
                : 'border-green-200 bg-gradient-to-br from-green-50 to-emerald-50'
            }`}>
              <CardHeader>
                <CardTitle className={`flex items-center gap-2 ${
                  profile?.subscription_type === 'trial' ? 'text-blue-700' : 'text-green-700'
                }`}>
                  <Shield className="h-5 w-5" />
                  {profile?.subscription_type === 'trial' ? 'Trial Gratis Aktif' : 'Status Premium Aktif'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <p className={`text-sm font-medium ${
                      profile?.subscription_type === 'trial' ? 'text-blue-600' : 'text-green-600'
                    }`}>Tipe Langganan</p>
                    <p className={`font-semibold ${
                      profile?.subscription_type === 'trial' ? 'text-blue-700' : 'text-green-700'
                    }`}>
                      {profile?.subscription_type === 'trial' ? 'Trial Gratis' : profile?.subscription_type || 'Premium'}
                    </p>
                  </div>
                  <div>
                    <p className={`text-sm font-medium ${
                      profile?.subscription_type === 'trial' ? 'text-blue-600' : 'text-green-600'
                    }`}>Berakhir</p>
                    <p className={`font-semibold ${
                      profile?.subscription_type === 'trial' ? 'text-blue-700' : 'text-green-700'
                    }`}>
                      {profile?.subscription_end_date ? 
                        new Date(profile.subscription_end_date).toLocaleDateString('id-ID') : 'Tidak diketahui'}
                    </p>
                  </div>
                  <div>
                    <p className={`text-sm font-medium ${
                      profile?.subscription_type === 'trial' ? 'text-blue-600' : 'text-green-600'
                    }`}>Status</p>
                    <p className={`font-semibold ${
                      profile?.subscription_type === 'trial' ? 'text-blue-700' : 'text-green-700'
                    }`}>
                      {profile?.subscription_type === 'trial' ? 'Akses Trial Penuh' : 'Akses Penuh'}
                    </p>
                  </div>
                </div>
                {profile?.subscription_type === 'trial' && (
                  <div className="mt-4 pt-4 border-t border-blue-200">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-blue-600">
                        Nikmati semua fitur premium selama masa trial
                      </p>
                      <Button 
                        onClick={() => navigate('/subscription')}
                        size="sm"
                        className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                      >
                        Upgrade ke Premium
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card className="border-2 border-yellow-200 bg-gradient-to-br from-yellow-50 to-orange-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-yellow-700">
                  <Settings className="h-5 w-5" />
                  Berlangganan untuk Akses Penuh
                </CardTitle>
                <CardDescription>
                  Dapatkan akses ke semua fitur premium EduTools Pro
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  onClick={() => navigate('/subscription')}
                  className="bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700"
                >
                  Lihat Paket Langganan
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-6">Tools Utama</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {quickActions.map((action, index) => (
              <Card 
                key={index} 
                className="group relative overflow-hidden border-2 hover:border-primary/30 transition-all duration-300 hover:shadow-lg hover:scale-[1.02] bg-white/80 backdrop-blur-sm"
              >
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${action.gradient} flex items-center justify-center text-white`}>
                      {action.icon}
                    </div>
                    <div>
                      <CardTitle className="text-lg">{action.title}</CardTitle>
                      <CardDescription>{action.description}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Button 
                    onClick={() => {
                      if (action.requiredSubscription && !hasSubscription()) {
                        navigate('/subscription');
                      } else {
                        navigate(action.route);
                      }
                    }}
                    className={`w-full bg-gradient-to-r ${action.gradient} hover:opacity-90 text-white`}
                  >
                    {action.requiredSubscription && !hasSubscription() ? 'Berlangganan untuk Akses' : 'Buka Tool'}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Stats and Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Stats Cards */}
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold mb-6">Statistik Penggunaan</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-blue-700">Total Penggunaan</CardTitle>
                  <TrendingUp className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-700">24</div>
                  <p className="text-xs text-blue-600">Sesi bulan ini</p>
                </CardContent>
              </Card>
              
              <Card className="bg-gradient-to-br from-green-50 to-teal-50 border-green-200">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-green-700">Tools Favorit</CardTitle>
                  <FileText className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-700">Quiz</div>
                  <p className="text-xs text-green-600">Paling sering digunakan</p>
                </CardContent>
              </Card>
              
              <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-purple-700">Waktu Aktif</CardTitle>
                  <Clock className="h-4 w-4 text-purple-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-purple-700">5.2h</div>
                  <p className="text-xs text-purple-600">Minggu ini</p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Recent Activity */}
          <div>
            <h2 className="text-2xl font-bold mb-6">Aktivitas Terbaru</h2>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Riwayat Penggunaan
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentActivities.map((activity, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                      <div className={`w-8 h-8 rounded-full bg-white flex items-center justify-center ${activity.color}`}>
                        {activity.icon}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{activity.title}</p>
                        <p className="text-xs text-muted-foreground">{activity.description}</p>
                      </div>
                    </div>
                  ))}
                  <div className="text-center pt-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => navigate('/activity')}
                    >
                      Lihat Semua Aktivitas
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
