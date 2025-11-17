-- Create test short link for debugging
INSERT OR REPLACE INTO short_links (user_id, original_url, short_code, title, description, is_active, created_at, updated_at)
VALUES ('test-user', 'https://www.google.com', 'test123', 'Test Link', 'Test link for debugging', 1, datetime('now'), datetime('now'));

INSERT OR REPLACE INTO short_links (user_id, original_url, short_code, title, description, is_active, created_at, updated_at)  
VALUES ('test-user', 'https://edutools.id', 'wocare', 'EduTools Pro Home', 'Redirect to EduTools Pro homepage', 1, datetime('now'), datetime('now'));