import { ArrowLeft, Shield, FileText, Users, Eye, Lock, AlertCircle, Phone, Mail } from 'lucide-react';
import { Button } from '@/react-app/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { useNavigate } from 'react-router';

export default function TermsAndConditions() {
  const navigate = useNavigate();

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
              <span className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                EduTools Pro
              </span>
            </div>
            
            <Button
              onClick={() => navigate('/')}
              variant="outline"
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Beranda
            </Button>
          </div>
        </div>
      </nav>

      {/* Header */}
      <section className="py-16 bg-gradient-to-r from-primary/10 to-purple-500/10">
        <div className="container mx-auto px-4 text-center">
          <FileText className="h-16 w-16 mx-auto mb-6 text-primary" />
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Syarat dan Ketentuan</h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Syarat dan ketentuan penggunaan platform EduTools Pro
          </p>
          <p className="text-sm text-muted-foreground mt-4">
            Terakhir diperbarui: 1 Oktober 2025
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="py-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="space-y-8">
            
            {/* Pendahuluan */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Shield className="h-6 w-6 text-primary" />
                  1. Pendahuluan
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  Selamat datang di EduTools Pro, platform pendidikan komprehensif yang menyediakan tools untuk randomisasi, analisis soal, kuis interaktif, dan evaluasi. Dengan menggunakan layanan kami, Anda setuju untuk terikat dengan syarat dan ketentuan berikut.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  EduTools Pro dikembangkan oleh <strong>Suherman - IT Development</strong> untuk membantu pendidik dalam melakukan berbagai aktivitas evaluasi dan analisis pendidikan.
                </p>
              </CardContent>
            </Card>

            {/* Layanan yang Tersedia */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Users className="h-6 w-6 text-primary" />
                  2. Layanan yang Tersedia
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-blue-900 mb-2">RandomizerPro</h4>
                    <p className="text-blue-700 text-sm">Alat randomisasi peserta dengan dukungan CSV lengkap untuk pembuatan urutan acak, pemilihan peserta, dan pembentukan grup.</p>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-purple-900 mb-2">QuizMaster Pro</h4>
                    <p className="text-purple-700 text-sm">Platform kuis interaktif dengan partisipasi real-time, penilaian otomatis, dan gameplay yang engaging.</p>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-green-900 mb-2">Question Analysis</h4>
                    <p className="text-green-700 text-sm">Analisis butir soal komprehensif untuk evaluasi tingkat kesulitan, indeks daya beda, dan kualitas soal.</p>
                  </div>
                  <div className="bg-orange-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-orange-900 mb-2">Assessment Pro</h4>
                    <p className="text-orange-700 text-sm">Sistem evaluasi peserta dan grup dengan akses evaluator eksternal dan kriteria penilaian dinamis.</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Akun Pengguna */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Lock className="h-6 w-6 text-primary" />
                  3. Akun Pengguna dan Keamanan
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-2 text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0"></div>
                    Anda bertanggung jawab untuk menjaga keamanan akun dan kata sandi Anda
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0"></div>
                    Informasi yang Anda berikan harus akurat dan terkini
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0"></div>
                    Dilarang membagikan akun dengan pihak lain tanpa izin
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0"></div>
                    Segera laporkan jika terjadi penggunaan akun yang tidak sah
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* Penggunaan Platform */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Eye className="h-6 w-6 text-primary" />
                  4. Penggunaan Platform
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <h4 className="font-semibold">Penggunaan yang Diizinkan:</h4>
                <ul className="space-y-2 text-muted-foreground ml-4">
                  <li>• Menggunakan platform untuk tujuan pendidikan dan evaluasi</li>
                  <li>• Mengunggah data peserta dalam format CSV yang valid</li>
                  <li>• Membuat dan mengelola kuis, analisis, dan assessment</li>
                  <li>• Mengunduh hasil analisis dan evaluasi</li>
                </ul>

                <h4 className="font-semibold mt-6">Penggunaan yang Dilarang:</h4>
                <ul className="space-y-2 text-muted-foreground ml-4">
                  <li>• Mengunggah konten yang melanggar hukum atau tidak pantas</li>
                  <li>• Menggunakan platform untuk tujuan komersial tanpa izin</li>
                  <li>• Mencoba mengakses data pengguna lain tanpa otorisasi</li>
                  <li>• Melakukan aktivitas yang dapat merusak sistem</li>
                </ul>
              </CardContent>
            </Card>

            {/* Privasi Data */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Shield className="h-6 w-6 text-primary" />
                  5. Privasi dan Perlindungan Data
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  Kami berkomitmen untuk melindungi privasi dan data Anda:
                </p>
                <ul className="space-y-2 text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0"></div>
                    Data yang Anda unggah akan digunakan sesuai dengan tujuan platform
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0"></div>
                    Kami tidak akan membagikan data pribadi Anda kepada pihak ketiga tanpa persetujuan
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0"></div>
                    Data disimpan dengan enkripsi dan keamanan tingkat enterprise
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0"></div>
                    Anda dapat meminta penghapusan data kapan saja
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* Langganan dan Pembayaran */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <FileText className="h-6 w-6 text-primary" />
                  6. Langganan dan Pembayaran
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  EduTools Pro menawarkan layanan berlangganan dengan ketentuan:
                </p>
                <ul className="space-y-2 text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0"></div>
                    Pembayaran dilakukan melalui gateway yang aman dan terpercaya
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0"></div>
                    Langganan aktif memberikan akses penuh ke semua fitur platform
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0"></div>
                    Voucher dapat digunakan untuk aktivasi tanpa pembayaran
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0"></div>
                    Tidak ada pengembalian dana untuk langganan yang sudah aktif
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* Pembatasan Tanggung Jawab */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <AlertCircle className="h-6 w-6 text-primary" />
                  7. Pembatasan Tanggung Jawab
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  EduTools Pro disediakan "sebagaimana adanya" dengan pembatasan tanggung jawab:
                </p>
                <ul className="space-y-2 text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0"></div>
                    Kami tidak bertanggung jawab atas kehilangan data yang disebabkan kelalaian pengguna
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0"></div>
                    Platform dapat mengalami downtime untuk maintenance tanpa pemberitahuan sebelumnya
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0"></div>
                    Hasil analisis adalah sebagai referensi dan tidak menggantikan penilaian profesional
                  </li>
                </ul>
              </CardContent>
            </Card>

            {/* Perubahan Syarat */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <FileText className="h-6 w-6 text-primary" />
                  8. Perubahan Syarat dan Ketentuan
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  Kami berhak mengubah syarat dan ketentuan ini kapan saja. Perubahan akan diinformasikan melalui platform dan akan berlaku setelah dipublikasikan.
                </p>
              </CardContent>
            </Card>

            {/* Kontak */}
            <Card className="bg-gradient-to-r from-primary/5 to-purple-500/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Phone className="h-6 w-6 text-primary" />
                  9. Kontak dan Dukungan
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground leading-relaxed">
                  Jika Anda memiliki pertanyaan tentang syarat dan ketentuan ini atau membutuhkan dukungan, silakan hubungi kami:
                </p>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3 p-4 bg-white rounded-lg border">
                    <Mail className="h-6 w-6 text-primary" />
                    <div>
                      <p className="font-semibold">Email Support</p>
                      <p className="text-primary">dicsolution.id@gmail.com</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-white rounded-lg border">
                    <Phone className="h-6 w-6 text-primary" />
                    <div>
                      <p className="font-semibold">WhatsApp</p>
                      <p className="text-primary">089502220415</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Footer Action */}
          <div className="text-center mt-12">
            <Button
              onClick={() => navigate('/')}
              size="lg"
              className="bg-gradient-to-r from-primary to-primary/80"
            >
              Kembali ke Beranda
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
