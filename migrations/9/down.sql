
-- Remove creator_user_id from assessments table
ALTER TABLE assessments DROP COLUMN creator_user_id;

-- Remove creator_user_id from quizzes table
ALTER TABLE quizzes DROP COLUMN creator_user_id;
