
CREATE TABLE assessments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  creator_name TEXT,
  access_token TEXT NOT NULL UNIQUE,
  is_active BOOLEAN DEFAULT 0,
  assessment_type TEXT DEFAULT 'participant',
  max_evaluators INTEGER DEFAULT 10,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE assessment_participants (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  assessment_id INTEGER NOT NULL,
  participant_name TEXT NOT NULL,
  participant_order INTEGER,
  group_name TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE assessment_criteria (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  assessment_id INTEGER NOT NULL,
  criteria_name TEXT NOT NULL,
  criteria_description TEXT,
  criteria_order INTEGER NOT NULL,
  weight INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE evaluations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  assessment_id INTEGER NOT NULL,
  participant_id INTEGER NOT NULL,
  criteria_id INTEGER NOT NULL,
  evaluator_name TEXT NOT NULL,
  rating TEXT NOT NULL,
  rating_value INTEGER NOT NULL,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_assessments_token ON assessments(access_token);
CREATE INDEX idx_evaluations_assessment ON evaluations(assessment_id);
CREATE INDEX idx_evaluations_participant ON evaluations(participant_id);
