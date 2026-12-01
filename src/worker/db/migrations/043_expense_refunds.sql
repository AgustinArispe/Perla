ALTER TABLE account_payments ADD COLUMN refund_operation_key TEXT;
ALTER TABLE account_payments ADD COLUMN refund_payload_hash TEXT;
ALTER TABLE account_payments ADD COLUMN refund_business_date TEXT;
ALTER TABLE account_payments ADD COLUMN refund_reason TEXT;
ALTER TABLE account_payments ADD COLUMN refund_actor_user_id TEXT REFERENCES users(id);
ALTER TABLE account_payments ADD COLUMN refund_shift_id TEXT REFERENCES register_shifts(id);
ALTER TABLE account_payments ADD COLUMN refund_movement_id TEXT REFERENCES register_movements(id);
CREATE UNIQUE INDEX account_payments_refund_key ON account_payments(refund_operation_key) WHERE refund_operation_key IS NOT NULL;
