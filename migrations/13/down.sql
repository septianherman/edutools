-- Remove test short links
DELETE FROM short_links WHERE short_code IN ('test123', 'wocare') AND user_id = 'test-user';