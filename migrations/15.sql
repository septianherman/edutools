
-- Clear existing test data to prevent UNIQUE constraint violations
DELETE FROM short_link_clicks WHERE short_link_id IN (
  SELECT id FROM short_links WHERE user_id IN ('test-user', 'debug-user')
);

DELETE FROM short_links WHERE user_id IN ('test-user', 'debug-user');

-- Add proper indexes if they don't exist
CREATE INDEX IF NOT EXISTS idx_short_links_short_code ON short_links(short_code);
CREATE INDEX IF NOT EXISTS idx_short_links_user_id ON short_links(user_id);
CREATE INDEX IF NOT EXISTS idx_short_links_is_active ON short_links(is_active);
