ALTER TABLE lot_movements ADD COLUMN location_id TEXT REFERENCES locations(id) ON DELETE RESTRICT;
CREATE INDEX lot_movements_trace_location ON lot_movements(lot_id,location_id,created_at_utc,sequence);
CREATE INDEX stock_transfer_item_lots_lot ON stock_transfer_item_lots(lot_id,transfer_item_id);
CREATE INDEX lot_movements_purchase_item ON lot_movements(purchase_item_id,sequence) WHERE purchase_item_id IS NOT NULL;
