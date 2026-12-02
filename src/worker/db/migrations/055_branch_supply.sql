ALTER TABLE locations ADD COLUMN kind TEXT NOT NULL DEFAULT 'STORE' CHECK(kind IN ('STORE','WAREHOUSE'));
ALTER TABLE locations ADD COLUMN requests_enabled INTEGER NOT NULL DEFAULT 0 CHECK(requests_enabled IN (0,1));

CREATE TABLE stock_transfer_requests (
  id TEXT PRIMARY KEY,
  number INTEGER NOT NULL UNIQUE,
  operation_key TEXT NOT NULL UNIQUE,
  payload_hash TEXT NOT NULL,
  from_location_id TEXT NOT NULL REFERENCES locations(id),
  to_location_id TEXT NOT NULL REFERENCES locations(id),
  note TEXT NOT NULL,
  created_by TEXT NOT NULL REFERENCES users(id),
  created_at_utc TEXT NOT NULL,
  closed_at_utc TEXT,
  closed_by TEXT REFERENCES users(id),
  close_reason TEXT,
  CHECK(from_location_id<>to_location_id)
) STRICT;

CREATE TABLE stock_transfer_request_lines (
  request_id TEXT NOT NULL REFERENCES stock_transfer_requests(id),
  product_id TEXT NOT NULL REFERENCES products(id),
  product_name TEXT NOT NULL,
  unit TEXT NOT NULL CHECK(unit IN ('UNIT','KG')),
  requested_base INTEGER NOT NULL CHECK(requested_base>0),
  PRIMARY KEY(request_id,product_id)
) STRICT;

ALTER TABLE stock_transfers ADD COLUMN request_id TEXT REFERENCES stock_transfer_requests(id);
CREATE INDEX stock_transfers_request ON stock_transfers(request_id,status);
CREATE INDEX stock_transfer_requests_route ON stock_transfer_requests(to_location_id,from_location_id,number);

CREATE VIEW stock_transfer_request_balances AS
SELECT l.*,
       COALESCE((SELECT SUM(i.dispatched_base)
         FROM stock_transfers t JOIN stock_transfer_items i ON i.transfer_id=t.id
         WHERE t.request_id=l.request_id AND t.status<>'CANCELLED' AND i.product_id=l.product_id),0) AS dispatched_base,
       COALESCE((SELECT SUM(CASE WHEN t.status='RECEIVED' THEN i.received_base ELSE i.dispatched_base END)
         FROM stock_transfers t JOIN stock_transfer_items i ON i.transfer_id=t.id
         WHERE t.request_id=l.request_id AND t.status<>'CANCELLED' AND i.product_id=l.product_id),0) AS covered_base
FROM stock_transfer_request_lines l;

ALTER TABLE register_shifts ADD COLUMN location_id TEXT REFERENCES locations(id);
UPDATE register_shifts SET location_id=(
  SELECT CASE WHEN COUNT(DISTINCT s.location_id)=1 THEN MIN(s.location_id) END
  FROM sale_orders s WHERE s.register_shift_id=register_shifts.id
);
CREATE TRIGGER register_shift_location_after_insert AFTER INSERT ON register_shifts
WHEN NEW.location_id IS NULL BEGIN
  UPDATE register_shifts SET location_id=COALESCE(
    (SELECT location_id FROM terminal_locations WHERE terminal_id=NEW.terminal_id),
    (SELECT id FROM locations WHERE is_default=1)
  ) WHERE id=NEW.id;
END;

CREATE TABLE user_operating_locations (
  user_id TEXT NOT NULL REFERENCES users(id),
  location_id TEXT NOT NULL REFERENCES locations(id),
  PRIMARY KEY(user_id,location_id)
) STRICT;
