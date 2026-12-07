ALTER TABLE commercial_documents ADD COLUMN selling_unit_id TEXT REFERENCES business_units(id);
UPDATE commercial_documents SET selling_unit_id=(
 SELECT s.business_unit_id FROM sales s JOIN sale_items i ON i.sale_id=s.id
 JOIN commercial_lines l ON l.id=i.commercial_line_id WHERE l.document_id=commercial_documents.id
 AND s.document_type='SALE' ORDER BY s.number LIMIT 1
) WHERE kind='ORDER' AND is_orc=0;
CREATE TABLE order_sources (
 line_id TEXT PRIMARY KEY REFERENCES commercial_lines(id),
 unit_id TEXT NOT NULL REFERENCES business_units(id),
 location_id TEXT NOT NULL REFERENCES locations(id),
 route TEXT NOT NULL CHECK(route IN ('REM','RDT'))
) STRICT;
CREATE TABLE internal_notes (
 number INTEGER PRIMARY KEY,
 kind TEXT NOT NULL CHECK(kind IN ('REM','REE','RDT')),
 sale_id TEXT NOT NULL REFERENCES sales(id),
 order_id TEXT NOT NULL REFERENCES commercial_documents(id),
 source_unit_id TEXT NOT NULL REFERENCES business_units(id),
 seller_id TEXT NOT NULL REFERENCES business_units(id),
 source_name TEXT NOT NULL, seller_name TEXT NOT NULL,
 location_name TEXT NOT NULL,
 UNIQUE(sale_id,kind), CHECK(source_unit_id<>seller_id)
) STRICT;
