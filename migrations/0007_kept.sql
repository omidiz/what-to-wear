-- The theme that a look fitted on its day, worked out by the server.
ALTER TABLE posts ADD COLUMN theme TEXT NOT NULL DEFAULT '';
-- Looks that someone keeps. Only a pointer: when the look goes, it goes here too. "cloth": the colors of clothes from photos, whose pictures are deleted after a day.
CREATE TABLE kept (user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, post_id TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE, at INTEGER NOT NULL, cloth TEXT NOT NULL DEFAULT '{}', PRIMARY KEY (user_id, post_id)) WITHOUT ROWID;
CREATE INDEX kept_post ON kept(post_id);
