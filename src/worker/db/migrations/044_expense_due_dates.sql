ALTER TABLE expenses ADD COLUMN due_on TEXT;
ALTER TABLE expenses ADD COLUMN due_revision INTEGER NOT NULL DEFAULT 1 CHECK(due_revision>0);
CREATE INDEX expenses_due ON expenses(status,due_on,id);
