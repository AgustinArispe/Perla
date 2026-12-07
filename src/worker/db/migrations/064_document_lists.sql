-- Match the first page and cursor order without sorting the full history.
CREATE INDEX sales_fiscal_sources ON sales(business_unit_id, created_at_utc DESC, id DESC)
WHERE status IN ('CONFIRMED','COMPLETED') AND total_cents>0;
CREATE INDEX fiscal_unit_issue_date ON fiscal_invoices(unit_id,json_extract(payload,'$.date'));
CREATE INDEX commercial_kind_page ON commercial_documents(kind,is_orc,created_at_utc DESC,id DESC);
