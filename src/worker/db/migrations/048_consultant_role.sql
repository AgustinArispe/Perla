-- Draft only. Apply with foreign keys disabled for rebuild and validate them
-- before commit. Do not register until authorization, UI and exports are ready.
PRAGMA legacy_alter_table=ON;
CREATE TABLE users_v48 (
 id TEXT PRIMARY KEY NOT NULL,
 username TEXT NOT NULL UNIQUE,
 name TEXT NOT NULL,
 role TEXT NOT NULL CHECK(role IN ('SELLER','SUPERVISOR','OWNER','CONSULTANT')),
 active INTEGER NOT NULL CHECK(active IN (0,1)),
 password_hash TEXT NOT NULL,
 revision INTEGER NOT NULL CHECK(revision>0),
 created_at_utc TEXT NOT NULL,
 updated_at_utc TEXT NOT NULL,
 system_admin INTEGER NOT NULL DEFAULT 0 CHECK(system_admin IN (0,1)),
 start_module TEXT,
 business_unit_id TEXT REFERENCES business_units(id) ON DELETE RESTRICT,
 CHECK(system_admin=0 OR role='OWNER')
) STRICT;
INSERT INTO users_v48(id,username,name,role,active,password_hash,revision,created_at_utc,updated_at_utc,system_admin,start_module,business_unit_id)
SELECT id,username,name,role,active,password_hash,revision,created_at_utc,updated_at_utc,system_admin,start_module,business_unit_id FROM users;
DROP TABLE users;
ALTER TABLE users_v48 RENAME TO users;
