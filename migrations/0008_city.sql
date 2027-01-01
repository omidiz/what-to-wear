-- The city that a look is shown in, when its owner wants that, and its country. Only while the look is public, then both are emptied again. "land" without "city": shown in the whole country.
ALTER TABLE posts ADD COLUMN city INTEGER;
ALTER TABLE posts ADD COLUMN land TEXT;
CREATE INDEX posts_city ON posts(city, created_at) WHERE city IS NOT NULL;
CREATE INDEX posts_land ON posts(land, created_at) WHERE land IS NOT NULL;
-- For emptying them in time without looking at all the others.
CREATE INDEX posts_leave ON posts(until) WHERE land IS NOT NULL;
