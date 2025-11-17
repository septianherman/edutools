
-- Remove essential system short links
DELETE FROM short_links WHERE user_id = 'system' AND short_code IN ('lisensi', 'home', 'dashboard', 'wa', 'premium');
