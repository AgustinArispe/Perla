CREATE TABLE fiscal_profiles(unit_id TEXT PRIMARY KEY REFERENCES business_units(id), config TEXT NOT NULL CHECK(json_valid(config))) STRICT;
CREATE TABLE fiscal_invoices(
 id TEXT PRIMARY KEY,unit_id TEXT NOT NULL REFERENCES business_units(id),source_id TEXT NOT NULL REFERENCES sales(id),
 environment TEXT NOT NULL, cuit TEXT NOT NULL,point INTEGER NOT NULL,type INTEGER NOT NULL,number INTEGER,
 payload TEXT NOT NULL CHECK(json_valid(payload)),state TEXT NOT NULL CHECK(state IN('BORRADOR','PENDIENTE','AUTORIZADA','RECHAZADA')),
 cae TEXT, expires TEXT,message TEXT,actor_id TEXT NOT NULL REFERENCES users(id),
 UNIQUE(source_id,environment), UNIQUE(environment,cuit,point,type,number)
) STRICT;
CREATE UNIQUE INDEX fiscal_pending_series ON fiscal_invoices(environment,cuit,point,type) WHERE state='PENDIENTE';
