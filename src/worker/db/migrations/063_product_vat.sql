-- NULL means unclassified, including every historical sale.
ALTER TABLE products ADD COLUMN vat_rate_id INTEGER CHECK(vat_rate_id IN (3,4,5,6,8,9));
ALTER TABLE sale_items ADD COLUMN vat_rate_id INTEGER CHECK(vat_rate_id IN (3,4,5,6,8,9));

CREATE TRIGGER snapshot_sale_vat AFTER INSERT ON sale_items
WHEN NEW.document_type='SALE' AND NEW.vat_rate_id IS NULL
BEGIN
  UPDATE sale_items SET vat_rate_id=(SELECT vat_rate_id FROM products WHERE id=NEW.product_id)
  WHERE id=NEW.id;
END;
