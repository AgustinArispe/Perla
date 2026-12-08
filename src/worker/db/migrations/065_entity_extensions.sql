-- Keep the plan's revision independent from edits to the business.
ALTER TABLE business_settings ADD COLUMN plan TEXT NOT NULL DEFAULT 'LEGACY'
  CHECK(plan IN ('LEGACY','NEGRA','NACAR','DORADA'));
ALTER TABLE business_settings ADD COLUMN plan_revision INTEGER NOT NULL DEFAULT 1 CHECK(plan_revision>0);
ALTER TABLE business_settings ADD COLUMN plan_updated_at TEXT NOT NULL DEFAULT '';
UPDATE business_settings SET (plan,plan_revision,plan_updated_at)=
  (SELECT plan,revision,updated_at_utc FROM commercial_plan WHERE id=1);
DROP TABLE commercial_plan;
CREATE VIEW commercial_plan AS SELECT id,plan,plan_revision AS revision,plan_updated_at AS updated_at_utc FROM business_settings;
CREATE TRIGGER commercial_plan_update INSTEAD OF UPDATE ON commercial_plan BEGIN
  UPDATE business_settings SET plan=NEW.plan,plan_revision=NEW.revision,plan_updated_at=NEW.updated_at_utc WHERE id=OLD.id;
END;

ALTER TABLE business_units ADD COLUMN fiscal_config TEXT CHECK(fiscal_config IS NULL OR json_valid(fiscal_config));
UPDATE business_units SET fiscal_config=(SELECT config FROM fiscal_profiles WHERE unit_id=business_units.id);
DROP TABLE fiscal_profiles;
CREATE TRIGGER protect_configured_unit BEFORE DELETE ON business_units WHEN OLD.fiscal_config IS NOT NULL BEGIN
  SELECT RAISE(ABORT,'La unidad tiene un perfil fiscal.');
END;
CREATE TRIGGER protect_configured_unit_id BEFORE UPDATE OF id ON business_units
WHEN OLD.fiscal_config IS NOT NULL AND OLD.id<>NEW.id BEGIN SELECT RAISE(ABORT,'La unidad tiene un perfil fiscal.'); END;

ALTER TABLE commercial_lines ADD COLUMN source_unit_id TEXT REFERENCES business_units(id);
ALTER TABLE commercial_lines ADD COLUMN source_location_id TEXT REFERENCES locations(id);
ALTER TABLE commercial_lines ADD COLUMN source_route TEXT CHECK(
  (source_route IS NULL AND source_unit_id IS NULL AND source_location_id IS NULL) OR
  (source_route IS NOT NULL AND source_route IN ('REM','RDT') AND source_unit_id IS NOT NULL AND source_location_id IS NOT NULL));
UPDATE commercial_lines SET (source_unit_id,source_location_id,source_route)=
  (SELECT unit_id,location_id,route FROM order_sources WHERE line_id=commercial_lines.id)
  WHERE id IN (SELECT line_id FROM order_sources);
DROP TABLE order_sources;
CREATE TRIGGER protect_sourced_line BEFORE DELETE ON commercial_lines WHEN OLD.source_route IS NOT NULL BEGIN
  SELECT RAISE(ABORT,'El renglón tiene un origen asignado.');
END;
CREATE TRIGGER protect_sourced_line_id BEFORE UPDATE OF id ON commercial_lines
WHEN OLD.source_route IS NOT NULL AND OLD.id<>NEW.id BEGIN SELECT RAISE(ABORT,'El renglón tiene un origen asignado.'); END;

ALTER TABLE terminals ADD COLUMN location_id TEXT REFERENCES locations(id) ON DELETE RESTRICT;
ALTER TABLE terminals ADD COLUMN location_updated_at TEXT CHECK((location_updated_at IS NULL)=(location_id IS NULL));
UPDATE terminals SET (location_id,location_updated_at)=
  (SELECT location_id,updated_at_utc FROM terminal_locations WHERE terminal_id=terminals.id);
DROP TABLE terminal_locations;
CREATE VIEW terminal_locations AS SELECT id AS terminal_id,location_id,location_updated_at AS updated_at_utc
  FROM terminals WHERE location_id IS NOT NULL;
CREATE TRIGGER protect_assigned_terminal_id BEFORE UPDATE OF id ON terminals
WHEN OLD.location_id IS NOT NULL AND OLD.id<>NEW.id BEGIN SELECT RAISE(ABORT,'La terminal tiene una ubicación asignada.'); END;

DROP TRIGGER number_customer_receipt;
ALTER TABLE account_payments ADD COLUMN receipt_number INTEGER CHECK (
  receipt_number IS NULL OR (direction='IN' AND party_id IS NOT NULL AND is_advance=0 AND advance_parent_id IS NULL));
CREATE UNIQUE INDEX account_receipt_number ON account_payments(receipt_number) WHERE receipt_number IS NOT NULL;
UPDATE account_payments SET receipt_number=(SELECT number FROM collection_numbers WHERE payment_id=account_payments.id)
  WHERE id IN (SELECT payment_id FROM collection_numbers);
DROP TABLE collection_numbers;
CREATE TRIGGER number_customer_receipt AFTER INSERT ON account_payments
WHEN NEW.direction='IN' AND NEW.party_id IS NOT NULL AND NEW.is_advance=0 AND NEW.advance_parent_id IS NULL BEGIN
  UPDATE account_payments SET receipt_number=(
    SELECT coalesce(max(receipt_number),0)+1 FROM account_payments WHERE receipt_number IS NOT NULL
  ) WHERE id=NEW.id;
END;
CREATE TRIGGER protect_numbered_payment BEFORE DELETE ON account_payments WHEN OLD.receipt_number IS NOT NULL BEGIN
  SELECT RAISE(ABORT,'El pago tiene un recibo numerado.');
END;
CREATE TRIGGER protect_receipt_identity BEFORE UPDATE OF id,receipt_number ON account_payments
WHEN OLD.receipt_number IS NOT NULL AND (OLD.receipt_number IS NOT NEW.receipt_number OR OLD.id<>NEW.id) BEGIN
  SELECT RAISE(ABORT,'El número del recibo es inmutable.');
END;
CREATE VIEW numbered_customer_collections AS SELECT id,operation_key,payload_hash,party_id AS customer_id,business_date,
  method,amount_cents,note,actor_user_id,actor_name,shift_id,register_movement_id,created_at_utc,receipt_number AS number
  FROM account_payments WHERE direction='IN' AND advance_parent_id IS NULL AND is_advance=0;

DROP INDEX commercial_lines_document;
CREATE INDEX stock_reservations_line ON stock_reservations(line_id);
