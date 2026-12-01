-- Existing installations retain all available features until explicitly assigned a plan.
CREATE TABLE commercial_plan (
  id INTEGER PRIMARY KEY CHECK(id=1),
  plan TEXT NOT NULL CHECK(plan IN ('LEGACY','NEGRA','NACAR','DORADA')),
  revision INTEGER NOT NULL CHECK(revision>0),
  updated_at_utc TEXT NOT NULL
) STRICT;
INSERT INTO commercial_plan(id,plan,revision,updated_at_utc)
VALUES(1,'LEGACY',1,strftime('%Y-%m-%dT%H:%M:%fZ','now'));
