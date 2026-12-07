ALTER TABLE commercial_documents ADD COLUMN is_orc INTEGER NOT NULL DEFAULT 0 CHECK(is_orc IN(0,1));
ALTER TABLE commercial_documents ADD COLUMN origin_id TEXT REFERENCES commercial_documents(id);
ALTER TABLE commercial_lines ADD COLUMN origin_line_id TEXT REFERENCES commercial_lines(id);
ALTER TABLE commercial_lines ADD COLUMN presentation TEXT;
CREATE INDEX commercial_origin ON commercial_documents(origin_id);
CREATE INDEX commercial_line_origin ON commercial_lines(origin_line_id);

-- Preserve operational PED identities, stock reservations, sales and fiscal references.
CREATE TEMP TABLE order_migration AS SELECT id AS ped,customer_reference AS reference,
 lower(hex(randomblob(4))||'-'||hex(randomblob(2))||'-4'||substr(hex(randomblob(2)),2)||'-a'||substr(hex(randomblob(2)),2)||'-'||hex(randomblob(6))) AS orc
 FROM commercial_documents WHERE kind='ORDER' AND customer_reference IS NOT NULL;
UPDATE commercial_documents SET customer_reference=NULL WHERE id IN (SELECT ped FROM order_migration);
INSERT INTO commercial_documents(id,kind,is_orc,status,operation_key,payload_hash,customer_id,conditions,origin_id,customer_reference,created_at_utc,actor_id)
 SELECT m.orc,'ORDER',1,'ACCEPTED',m.orc,'migration-60',d.customer_id,d.conditions,d.source_quote_id,m.reference,d.created_at_utc,d.actor_id
 FROM order_migration m JOIN commercial_documents d ON d.id=m.ped;
INSERT INTO commercial_lines(id,document_id,position,product_id,product_name,unit,quantity_base,unit_price_cents,origin_line_id)
 SELECT lower(hex(randomblob(4))||'-'||hex(randomblob(2))||'-4'||substr(hex(randomblob(2)),2)||'-b'||substr(hex(randomblob(2)),2)||'-'||hex(randomblob(6))),m.orc,l.position,l.product_id,l.product_name,l.unit,l.quantity_base,l.unit_price_cents,
 (SELECT q.id FROM commercial_lines q WHERE q.document_id=d.source_quote_id AND q.position=l.position AND q.product_id=l.product_id)
 FROM commercial_lines l JOIN order_migration m ON m.ped=l.document_id JOIN commercial_documents d ON d.id=m.ped;
UPDATE commercial_documents SET origin_id=(SELECT orc FROM order_migration WHERE ped=id),source_quote_id=NULL WHERE id IN(SELECT ped FROM order_migration);
UPDATE commercial_lines AS l SET origin_line_id=(SELECT o.id FROM order_migration m JOIN commercial_lines o ON o.document_id=m.orc WHERE m.ped=l.document_id AND o.position=l.position)
 WHERE document_id IN(SELECT ped FROM order_migration);
DROP TABLE order_migration;

CREATE VIEW commercial_allocations AS
 SELECT child.origin_line_id AS line_id,
 sum(CASE WHEN d.status='CANCELLED' THEN coalesce(s.delivered,0) ELSE child.quantity_base END) allocated,
 sum(coalesce(s.delivered,0)) delivered,sum(coalesce(r.reserved,0)) reserved
 FROM commercial_lines child JOIN commercial_documents d ON d.id=child.document_id
 LEFT JOIN (SELECT i.commercial_line_id,sum(i.quantity_base) delivered FROM sale_items i JOIN sales s ON s.id=i.sale_id WHERE s.document_type='SALE' AND s.status IN ('COMPLETED','VOIDED') GROUP BY i.commercial_line_id) s ON s.commercial_line_id=child.id
 LEFT JOIN (SELECT line_id,sum(quantity_base) reserved FROM stock_reservations GROUP BY line_id) r ON r.line_id=child.id
 WHERE child.origin_line_id IS NOT NULL GROUP BY child.origin_line_id;
