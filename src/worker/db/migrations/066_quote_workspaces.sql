CREATE TABLE quote_workspaces (
 id TEXT PRIMARY KEY NOT NULL, owner_id TEXT NOT NULL REFERENCES users(id),
 unit_id TEXT NOT NULL REFERENCES business_units(id), title TEXT NOT NULL,
 revision INTEGER NOT NULL CHECK(revision>0), updated TEXT NOT NULL,
 body TEXT NOT NULL CHECK(json_valid(body))
) STRICT;
CREATE INDEX quote_workspaces_owner ON quote_workspaces(owner_id,unit_id,updated DESC);
