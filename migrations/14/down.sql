
-- Remove test short links
DELETE FROM short_links WHERE short_code IN ('lisensi', 'home', 'dashboard') AND user_id = 'debug-user';
