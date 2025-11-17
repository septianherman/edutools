
-- Rollback: Remove indexes
DROP INDEX IF EXISTS idx_short_links_is_active;
DROP INDEX IF EXISTS idx_short_links_user_id;
DROP INDEX IF EXISTS idx_short_links_short_code;

-- Note: We cannot restore deleted test data in rollback
-- This is intentional as test data should not be in production
