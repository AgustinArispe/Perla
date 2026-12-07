export const saleCommercialOrigins = `WITH RECURSIVE chain(id) AS (
          SELECT DISTINCT l.document_id FROM sale_items i JOIN commercial_lines l ON l.id=i.commercial_line_id WHERE i.sale_id=?
          UNION SELECT coalesce(d.origin_id,d.source_quote_id) FROM commercial_documents d JOIN chain c ON c.id=d.id
        )
        SELECT d.id, CASE WHEN d.is_orc THEN 'ORC' WHEN d.kind='ORDER' THEN 'PED' ELSE 'COT' END kind,
          upper(substr(d.id,1,8)) reference, d.customer_reference orderReference, d.created_at_utc createdAt
        FROM commercial_documents d JOIN chain ON chain.id=d.id
        ORDER BY d.created_at_utc DESC,d.id DESC`;
