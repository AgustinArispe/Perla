CREATE TABLE replenishment_receipt_observations (
  id TEXT PRIMARY KEY,
  line_id TEXT NOT NULL REFERENCES replenishment_order_lines(id),
  quantity_base INTEGER NOT NULL CHECK(quantity_base>0),
  unit_cost_cents INTEGER NOT NULL CHECK(unit_cost_cents>0),
  lot_code TEXT NOT NULL,
  expires_on TEXT,
  reason TEXT NOT NULL,
  business_date TEXT NOT NULL,
  created_by TEXT NOT NULL REFERENCES users(id),
  created_at_utc TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'HELD' CHECK(state IN ('HELD','ACCEPTED','REJECTED')),
  resolution TEXT,
  resolved_by TEXT REFERENCES users(id),
  resolved_at_utc TEXT,
  purchase_id TEXT REFERENCES purchases(id)
) STRICT;
CREATE INDEX replenishment_receipt_observations_line ON replenishment_receipt_observations(line_id,state);

ALTER TABLE expenses ADD COLUMN location_id TEXT REFERENCES locations(id);
CREATE INDEX expenses_location_date ON expenses(location_id,business_date) WHERE status='POSTED';
