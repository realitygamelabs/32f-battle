CREATE TABLE IF NOT EXISTS battles (
 id TEXT PRIMARY KEY,
 a INTEGER NOT NULL CHECK(a BETWEEN 1 AND 88),
 b INTEGER NOT NULL CHECK(b BETWEEN 1 AND 88 AND a<>b),
 mode TEXT NOT NULL CHECK(mode IN ('survivor','canon')),
 winner INTEGER CHECK(winner IN (0,a,b)),
 created INTEGER DEFAULT (unixepoch()),
 CHECK(mode='canon' OR (a<=80 AND b<=80))
);
CREATE INDEX IF NOT EXISTS pending ON battles(created) WHERE winner IS NULL;
