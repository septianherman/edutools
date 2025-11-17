
-- Ensure essential short links exist with proper data
INSERT OR IGNORE INTO short_links (user_id, original_url, short_code, title, description, is_active, created_at, updated_at)
VALUES 
('system', 'https://edutools.id/terms', 'lisensi', 'Syarat dan Ketentuan EduTools Pro', 'Halaman Terms and Conditions EduTools Pro dengan informasi lengkap tentang penggunaan platform', 1, datetime('now'), datetime('now')),
('system', 'https://edutools.id', 'home', 'Halaman Utama EduTools Pro', 'Platform pendidikan terlengkap dengan 4 tools profesional: RandomizerPro, QuizMaster, Question Analysis, dan Assessment Pro', 1, datetime('now'), datetime('now')),
('system', 'https://edutools.id/dashboard', 'dashboard', 'Dashboard EduTools Pro', 'Dashboard pengguna untuk mengakses semua fitur premium EduTools Pro', 1, datetime('now'), datetime('now')),
('system', 'https://wa.me/6289502220415', 'wa', 'WhatsApp Support EduTools Pro', 'Hubungi tim support EduTools Pro melalui WhatsApp untuk bantuan dan pertanyaan', 1, datetime('now'), datetime('now')),
('system', 'https://edutools.id/subscription', 'premium', 'Berlangganan EduTools Pro', 'Dapatkan akses premium ke semua fitur EduTools Pro dengan berlangganan sekarang', 1, datetime('now'), datetime('now'));
