
-- Add creator_user_id to quizzes table
ALTER TABLE quizzes ADD COLUMN creator_user_id TEXT;

-- Add creator_user_id to assessments table
ALTER TABLE assessments ADD COLUMN creator_user_id TEXT;
