CREATE TABLE worn (id TEXT PRIMARY KEY REFERENCES clothes(id) ON DELETE CASCADE, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, color TEXT NOT NULL, pattern INTEGER NOT NULL DEFAULT 0, size INTEGER NOT NULL, front_points TEXT NOT NULL, front_type TEXT NOT NULL, front BLOB NOT NULL, back_points TEXT, back_type TEXT, back BLOB);
CREATE INDEX worn_user ON worn(user_id);
