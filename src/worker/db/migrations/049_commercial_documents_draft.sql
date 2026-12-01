-- Borrador de desarrollo; no registrar hasta integrar permisos y circuito completo.
CREATE TABLE commercial_documents (
 id TEXT PRIMARY KEY, kind TEXT NOT NULL CHECK(kind IN ('QUOTE','ORDER')),
 status TEXT NOT NULL CHECK(status IN ('DRAFT','SENT','ACCEPTED','REJECTED','EXPIRED','CONFIRMED','PARTIAL','FULFILLED','CANCELLED')),
 revision INTEGER NOT NULL DEFAULT 1, operation_key TEXT NOT NULL UNIQUE, payload_hash TEXT NOT NULL,
 customer_id TEXT REFERENCES parties(id), valid_until TEXT, conditions TEXT CHECK(conditions IS NULL OR length(conditions)<=2000), source_quote_id TEXT UNIQUE REFERENCES commercial_documents(id),
 source_version_id TEXT REFERENCES commercial_documents(id),
 created_at_utc TEXT NOT NULL, actor_id TEXT NOT NULL REFERENCES users(id)
) STRICT;
CREATE TABLE commercial_lines (
 id TEXT PRIMARY KEY, document_id TEXT NOT NULL REFERENCES commercial_documents(id), position INTEGER NOT NULL,
 product_id TEXT NOT NULL REFERENCES products(id), product_name TEXT NOT NULL, unit TEXT NOT NULL,
 quantity_base INTEGER NOT NULL CHECK(quantity_base>0), unit_price_cents INTEGER NOT NULL CHECK(unit_price_cents>=0),
 UNIQUE(document_id,position)
) STRICT;
CREATE INDEX commercial_lines_document ON commercial_lines(document_id,position);
CREATE INDEX commercial_lines_product ON commercial_lines(product_id,id);
CREATE TABLE stock_reservations (
 id TEXT PRIMARY KEY, line_id TEXT NOT NULL REFERENCES commercial_lines(id),
 location_id TEXT NOT NULL REFERENCES locations(id), lot_id TEXT REFERENCES inventory_lots(id), quantity_base INTEGER NOT NULL CHECK(quantity_base>0)
) STRICT;
CREATE INDEX stock_reservations_location_line ON stock_reservations(location_id,line_id);
CREATE UNIQUE INDEX stock_reservations_line_location_unassigned ON stock_reservations(line_id,location_id) WHERE lot_id IS NULL;
CREATE UNIQUE INDEX stock_reservations_line_location_lot ON stock_reservations(line_id,location_id,lot_id) WHERE lot_id IS NOT NULL;
CREATE INDEX stock_reservations_location_lot ON stock_reservations(location_id,lot_id) WHERE lot_id IS NOT NULL;
ALTER TABLE sale_items ADD COLUMN commercial_line_id TEXT REFERENCES commercial_lines(id);
CREATE INDEX sale_items_commercial_line ON sale_items(commercial_line_id) WHERE commercial_line_id IS NOT NULL;
CREATE INDEX commercial_documents_listing ON commercial_documents(kind,created_at_utc DESC,id DESC);
