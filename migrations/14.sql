
-- Create a short link for "lisensi" for testing
INSERT INTO short_links (user_id, original_url, short_code, title, description, is_active, created_at, updated_at)
VALUES ('debug-user', 'https://edutools.id/terms', 'lisensi', 'Syarat dan Ketentuan EduTools Pro', 'Link ke halaman Terms and Conditions', 1, datetime('now'), datetime('now'));

-- Also create some other useful test links
INSERT OR IGNORE INTO short_links (user_id, original_url, short_code, title, description, is_active, created_at, updated_at)
VALUES 
('debug-user', 'https://edutools.id', 'home', 'Halaman Utama EduTools Pro', 'Link ke halaman utama aplikasi', 1, datetime('now'), datetime('now')),
('debug-user', 'https://edutools.id/dashboard', 'dashboard', 'Dashboard EduTools Pro', 'Link ke dashboard pengguna', 1, datetime('now'), datetime('now'));
