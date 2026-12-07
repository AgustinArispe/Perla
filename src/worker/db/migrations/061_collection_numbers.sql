CREATE TABLE collection_numbers (
  number INTEGER PRIMARY KEY,
  payment_id TEXT NOT NULL UNIQUE REFERENCES account_payments(id) ON DELETE RESTRICT
) STRICT;
INSERT INTO collection_numbers(payment_id)
  SELECT id FROM customer_collections ORDER BY created_at_utc,id;
CREATE TRIGGER number_customer_receipt AFTER INSERT ON account_payments
WHEN NEW.direction='IN' AND NEW.party_id IS NOT NULL AND NEW.is_advance=0 AND NEW.advance_parent_id IS NULL
BEGIN
  INSERT INTO collection_numbers(payment_id) VALUES(NEW.id);
END;
