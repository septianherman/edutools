import { Shuffle, BarChart3, Brain, Users, LogIn, Zap, Shield, Globe, Target, Star, Trophy, CheckCircle, Mail, Phone, Menu, X } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { Button } from '@/react-app/components/ui/button';
import { useNavigate } from 'react-router';
import { useAuth } from '@/react-app/contexts/MochaAuthContext';
import { useState } from 'react';

export default function LandingPage() {
  const navigate = useNavigate();
  const { user, login } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const features = [
    {
      icon: <Shuffle className="h-8 w-8" />,
      title: "RandomizerPro",
      description: "Alat randomisasi peserta profesional dengan dukungan CSV lengkap",
      features: ["Pembuatan urutan acak", "Pemilihan peserta acak", "Pembentukan grup otomatis", "Ekspor hasil dalam berbagai format"],
      route: "/randomizer/upload",
      gradient: "from-blue-500 to-purple-600",
      bgGradient: "from-blue-50 to-purple-50",
      image: "https://images.unsplash.com/photo-1509228468518-180dd4864904?w=400&h=250&fit=crop&crop=center"
    },
    {
      icon: <Brain className="h-8 w-8" />,
      title: "QuizMaster Pro",
      description: "Platform kuis interaktif dengan partisipasi real-time yang menarik",
      features: ["Hosting kuis langsung", "Respons real-time", "Penilaian otomatis", "Gameplay yang engaging"],
      route: "/quiz",
      gradient: "from-purple-500 to-pink-600",
      bgGradient: "from-purple-50 to-pink-50",
      image: "https://images.unsplash.com/photo-1606092195730-5d7b9af1efc5?w=400&h=250&fit=crop&crop=center"
    },
    {
      icon: <BarChart3 className="h-8 w-8" />,
      title: "Question Analysis",
      description: "Analisis butir soal komprehensif untuk evaluasi pendidikan yang mendalam",
      features: ["Analisis tingkat kesulitan", "Indeks daya beda", "Penilaian kualitas soal", "Laporan detail"],
      route: "/analysis/upload",
      gradient: "from-green-500 to-teal-600",
      bgGradient: "from-green-50 to-teal-50",
      image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&h=250&fit=crop&crop=center"
    },
    {
      icon: <Users className="h-8 w-8" />,
      title: "Assessment Pro",
      description: "Sistem evaluasi peserta dan grup dengan akses evaluator eksternal",
      features: ["Kriteria penilaian dinamis", "Akses evaluator eksternal", "Evaluasi berbasis token", "Hasil ranking & unduhan"],
      route: "/assessment",
      gradient: "from-orange-500 to-red-600",
      bgGradient: "from-orange-50 to-red-50",
      image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400&h=250&fit=crop&crop=center"
    }
  ];

  const advantages = [
    {
      icon: <Zap className="h-6 w-6" />,
      title: "Teknologi Terdepan",
      description: "Dibangun dengan teknologi modern untuk performa optimal"
    },
    {
      icon: <Shield className="h-6 w-6" />,
      title: "Keamanan Terjamin",
      description: "Data Anda aman dengan enkripsi tingkat enterprise"
    },
    {
      icon: <Globe className="h-6 w-6" />,
      title: "Akses Dimana Saja",
      description: "Platform berbasis cloud yang dapat diakses kapan dan dimana saja"
    },
    {
      icon: <Target className="h-6 w-6" />,
      title: "Presisi Tinggi",
      description: "Algoritma yang telah teruji untuk hasil yang akurat dan reliable"
    }
  ];

  const testimonials = [
    {
      name: "Dr. Arwanto, M.Pd",
      role: "Dosen UMC",
      content: "EduTools Pro telah mengubah cara kami melakukan evaluasi. Fitur analisis soal sangat membantu meningkatkan kualitas ujian.",
      rating: 5
    },
    {
      name: "Dr. Irfan Hilmi, M.Pdi",
      role: "Dosen Unv. Sabili Bandung",
      content: "Platform yang luar biasa! RandomizerPro membuat pembagian kelompok mahasiswa menjadi adil dan efisien.",
      rating: 5
    },
    {
      name: "Maman Rakhmanudin, M.Pd",
      role: "Guru SMA N 1 Lohbener Indramayu",
      content: "QuizMaster Pro membuat pembelajaran menjadi lebih interaktif. Siswa-siswa sangat antusias!",
      rating: 5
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
                className="w-8 h-8 md:w-10 md:h-10 object-contain"
              />
              <span className="text-lg md:text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                EduTools Pro
              </span>
            </div>
            
            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-4">
              {user ? (
                <Button
                  onClick={() => navigate('/dashboard')}
                  className="flex items-center gap-2 bg-gradient-to-r from-primary to-primary/80"
                >
                  Buka Dashboard
                </Button>
              ) : (
                <Button
                  onClick={login}
                  className="flex items-center justify-center gap-3 bg-gradient-to-r from-primary to-primary/80 px-6"
                >
                  <LogIn className="h-4 w-4" />
                  <svg className="h-4 w-4" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                </Button>
              )}
            </div>
            
            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </Button>
            </div>
          </div>
          
          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden mt-4 border-t border-white/20 pt-4">
              <div className="flex flex-col space-y-3">
                {user ? (
                  <Button
                    onClick={() => {
                      navigate('/dashboard');
                      setMobileMenuOpen(false);
                    }}
                    className="w-full bg-gradient-to-r from-primary to-primary/80"
                  >
                    Buka Dashboard
                  </Button>
                ) : (
                  <Button
                    onClick={() => {
                      login();
                      setMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-primary to-primary/80"
                  >
                    <LogIn className="h-4 w-4" />
                    <svg className="h-4 w-4" viewBox="0 0 24 24">
                      <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    Masuk dengan Google
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-purple-500/5 to-blue-500/10"></div>
        <div className="container mx-auto px-4 relative">
          <div className="max-w-4xl mx-auto text-center">
            <div className="flex justify-center mb-8">
              <img 
                src="https://mocha-cdn.com/019983f8-82fb-7d7a-a582-846ef24871c1/logo-edutools-pro.png" 
                alt="EduTools Pro" 
                className="w-24 h-24 object-contain drop-shadow-lg"
              />
            </div>
            <h1 className="text-6xl md:text-7xl font-bold bg-gradient-to-r from-primary via-purple-600 to-blue-600 bg-clip-text text-transparent mb-6">
              EduTools Pro
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed">
              Platform pendidikan terdepan dengan 4 tools profesional untuk randomisasi, analisis soal, kuis interaktif, dan evaluasi komprehensif
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button 
                size="lg"
                onClick={() => user ? navigate('/dashboard') : login()}
                className="bg-gradient-to-r from-primary to-primary/80 hover:opacity-90 text-white px-8 py-4 text-lg flex items-center gap-3"
              >
                {user ? (
                  'Buka Dashboard'
                ) : (
                  <>
                    <LogIn className="h-5 w-5" />
                    <svg className="h-5 w-5" viewBox="0 0 24 24">
                      <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                  </>
                )}
              </Button>
              <Button 
                variant="outline" 
                size="lg"
                onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                className="px-8 py-4 text-lg"
              >
                Lihat Fitur
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white/50 backdrop-blur-sm">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="text-4xl font-bold text-primary mb-2">4</div>
              <div className="text-muted-foreground">Tools Profesional</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-primary mb-2">CSV</div>
              <div className="text-muted-foreground">Format Support</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-primary mb-2">∞</div>
              <div className="text-muted-foreground">Unlimited Access</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-primary mb-2">24/7</div>
              <div className="text-muted-foreground">Cloud Platform</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Fitur Unggulan</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Empat tools profesional yang dirancang khusus untuk kebutuhan pendidikan modern
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {features.map((feature, index) => (
              <Card 
                key={index} 
                className="group relative overflow-hidden border-2 hover:border-primary/30 transition-all duration-500 hover:shadow-2xl hover:scale-[1.02] bg-white/80 backdrop-blur-sm"
              >
                <div className="relative h-48 overflow-hidden">
                  <img 
                    src={feature.image} 
                    alt={feature.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-80`}></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-white">
                      {feature.icon}
                    </div>
                  </div>
                </div>
                
                <CardHeader>
                  <CardTitle className="text-2xl font-bold mb-2">
                    {feature.title}
                  </CardTitle>
                  <CardDescription className="text-base">
                    {feature.description}
                  </CardDescription>
                </CardHeader>
                
                <CardContent>
                  <div className="mb-6">
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      Fitur Utama:
                    </h4>
                    <ul className="space-y-2">
                      {feature.features.map((item, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-sm">
                          <div className="w-2 h-2 rounded-full bg-primary"></div>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Button 
                    onClick={() => user ? navigate('/dashboard') : login()}
                    size="lg"
                    className={`w-full bg-gradient-to-r ${feature.gradient} hover:opacity-90 text-white shadow-lg transition-all duration-300 flex items-center justify-center gap-3`}
                  >
                    {user ? 'Akses Dashboard' : (
                      <>
                        <LogIn className="h-4 w-4" />
                        <svg className="h-4 w-4" viewBox="0 0 24 24">
                          <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                          <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                          <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                          <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                        </svg>
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Advantages Section */}
      <section className="py-20 bg-gradient-to-br from-primary/5 to-purple-500/5">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Mengapa Memilih EduTools Pro?</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Platform yang dirancang dengan teknologi terdepan untuk memberikan pengalaman terbaik
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
            {advantages.map((advantage, index) => (
              <div key={index} className="text-center group">
                <div className="w-16 h-16 bg-gradient-to-r from-primary to-primary/60 rounded-2xl flex items-center justify-center text-white mx-auto mb-4 transition-transform duration-300 group-hover:scale-110 shadow-lg">
                  {advantage.icon}
                </div>
                <h3 className="text-xl font-bold mb-2">{advantage.title}</h3>
                <p className="text-muted-foreground">{advantage.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Testimoni Pengguna</h2>
            <p className="text-xl text-muted-foreground">
              Apa kata para educator yang telah menggunakan EduTools Pro
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="bg-white/80 backdrop-blur-sm border-2 hover:border-primary/20 transition-all duration-300 hover:shadow-lg">
                <CardHeader>
                  <div className="flex items-center gap-1 mb-3">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <CardDescription className="text-base italic">
                    "{testimonial.content}"
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div>
                    <p className="font-semibold">{testimonial.name}</p>
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary to-primary/80">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-3xl mx-auto text-white">
            <Trophy className="h-16 w-16 mx-auto mb-6" />
            <h2 className="text-4xl font-bold mb-4">Siap Meningkatkan Pengalaman Pendidikan?</h2>
            <p className="text-xl mb-8 opacity-90">
              Bergabunglah dengan ribuan educator yang telah mempercayakan kebutuhan analisis dan evaluasi mereka pada EduTools Pro
            </p>
            <Button 
              size="lg"
              onClick={() => user ? navigate('/dashboard') : login()}
              className="bg-white text-primary hover:bg-white/90 px-8 py-4 text-lg font-semibold flex items-center gap-3"
            >
              {user ? 'Buka Dashboard' : (
                <>
                  <LogIn className="h-5 w-5" />
                  <svg className="h-5 w-5" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                </>
              )}
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div className="col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <img 
                  src="https://mocha-cdn.com/019983f8-82fb-7d7a-a582-846ef24871c1/logo-edutools-pro.png" 
                  alt="EduTools Pro" 
                  className="w-10 h-10 object-contain"
                />
                <span className="text-2xl font-bold">EduTools Pro</span>
              </div>
              <p className="text-gray-400 mb-4">
                Platform pendidikan profesional dengan tools terintegrasi untuk randomisasi, analisis soal, kuis interaktif, dan evaluasi komprehensif.
              </p>
              
              {/* Support Contact */}
              <div className="space-y-3">
                <h4 className="font-semibold text-white">Kontak Support</h4>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-gray-400">
                    <Mail className="h-4 w-4" />
                    <a href="mailto:dicsolution.id@gmail.com" className="hover:text-primary transition-colors">
                      dicsolution.id@gmail.com
                    </a>
                  </div>
                  <div className="flex items-center gap-2 text-gray-400">
                    <Phone className="h-4 w-4" />
                    <a href="https://wa.me/6289502220415" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">
                      089502220415 (WhatsApp)
                    </a>
                  </div>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Fitur Utama</h4>
              <ul className="space-y-2 text-gray-400">
                <li>RandomizerPro</li>
                <li>QuizMaster Pro</li>
                <li>Question Analysis</li>
                <li>Assessment Pro</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Platform</h4>
              <ul className="space-y-2 text-gray-400">
                <li>Web Application</li>
                <li>Cloud Based</li>
                <li>Mobile Friendly</li>
                <li>Real-time</li>
              </ul>
              
              <h4 className="font-semibold mb-4 mt-6">Legal</h4>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <button 
                    onClick={() => navigate('/terms')} 
                    className="hover:text-primary transition-colors text-left"
                  >
                    Syarat & Ketentuan
                  </button>
                </li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-700 pt-8 text-center">
            <p className="text-gray-400">
              Copyright all rights reserved @ <span className="text-primary">IT Development - EduTools Pro</span>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
