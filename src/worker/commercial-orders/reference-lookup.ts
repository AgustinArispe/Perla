import type Database from 'better-sqlite3';
import { normalizeSearch } from '../../domain/values';
import { hasPermission } from '../../domain/permissions';
import { featureForOperation } from '../../domain/features';
import type { User } from '../../shared/auth';
import type { FeatureStatus } from '../../shared/features';
import { deliveryNoteFeatures } from '../../shared/delivery-notes';
import { PRIMARY_UNIT_ID } from '../../shared/business-units';
import {
  referenceLookup,
  type ReferenceCandidate,
  type ReferenceGroup,
  type ReferenceTerm,
} from '../../shared/reference-lookup';

const operations = {
  PROVEEDOR: 'suppliers.search',
  CLIENTE: 'customers.search',
  PRODUCTO: 'products.search',
  PRESENTACION: 'presentations.list',
  COT: 'commercialQuotes.list',
  ORC: 'commercialOrders.list',
  PED: 'commercialOrders.list',
  'COT-PROV': 'control.execute',
  'PED-PROV': 'control.execute',
  CAJA: 'preparedOrders.list',
  REM: 'deliveryNotes.list',
  REE: 'deliveryNotes.list',
  TRASLADO: 'deliveryNotes.list',
} as const;
const noteKinds = { REM: 'SALE', REE: 'PURCHASE', TRASLADO: 'TRANSFER' } as const;
type Kind = ReferenceTerm['kind'];

// The CTE contains only searchable, displayable fields. Rank before limiting so an
// exact identifier cannot be displaced by alphabetically earlier partial matches.
function search(
  db: Database.Database,
  term: ReferenceTerm,
  actor: User,
  currentUnit: string,
): ReferenceCandidate[] {
  const { kind } = term,
    query = normalizeSearch(term.query);
  if (!query) return [];
  let source: string;
  const params: Record<string, string | null> = { q: query };
  const limited = actor.role === 'SUPERVISOR';
  const locations = limited && actor.locationIds?.length;
  if (kind === 'PROVEEDOR' || kind === 'CLIENTE') {
    const role = kind === 'CLIENTE' ? 'is_customer' : 'is_supplier';
    source = `SELECT id,name label,substr(id,1,8) evidence,search_name title,lower(id) code,'' other FROM parties WHERE active=1 AND ${role}=1`;
  } else if (kind === 'PRODUCTO') {
    source = `SELECT id,name label,sku||' · '||CASE sale_unit WHEN 'KG' THEN 'Por kilo' ELSE 'Por unidad' END evidence,search_name title,bocha_search(sku) code,bocha_search(barcode) other FROM products WHERE active=1`;
  } else if (kind === 'PRESENTACION') {
    source = `SELECT x.id,x.name label,p.name||' · '||p.sku||' · '||x.factor_base||CASE p.sale_unit WHEN 'KG' THEN ' g' ELSE ' un.' END evidence,bocha_search(x.name) title,bocha_search(x.barcode) code,p.search_name||' '||lower(p.sku) other FROM product_presentations x JOIN products p ON p.id=x.product_id WHERE x.active AND p.active`;
  } else if (kind === 'COT-PROV' || kind === 'PED-PROV') {
    const quote = kind === 'COT-PROV';
    source = `SELECT o.id,${quote ? "'COT proveedor '||q.reference" : "'PED proveedor '||o.number"} label,
      p.name||' · '||l.name||' · '||${quote ? "'PED '||o.number" : "coalesce('COT '||q.reference,'Sin COT vinculada')"}||' · '||o.status||' · '||substr(o.created_at_utc,1,10) evidence,
      p.search_name title,bocha_search(q.reference) code,cast(o.number AS text) other
      FROM replenishment_orders o JOIN parties p ON p.id=o.supplier_id
      JOIN locations l ON l.id=o.location_id
      ${quote ? 'JOIN' : 'LEFT JOIN'} supplier_quotations q ON q.order_id=o.id WHERE 1=1`;
    if (locations) {
      params.locations = JSON.stringify(actor.locationIds);
      source += ' AND o.location_id IN (SELECT value FROM json_each(@locations))';
    }
    if (!quote && /^\d+$/.test(query)) {
      params.q = query.replace(/^0+(?=\d)/, '');
      source += ' AND o.number=CAST(@q AS INTEGER)';
    }
  } else if (kind === 'COT' || kind === 'ORC' || kind === 'PED') {
    params.kind = kind === 'COT' ? 'QUOTE' : 'ORDER';
    params.prefix = kind;
    source = `SELECT d.id,@prefix||' '||coalesce(d.customer_reference,upper(substr(d.id,1,8))) label,
   coalesce(p.name||' · ','')||CASE WHEN d.kind='QUOTE' AND d.status IN ('SENT','DRAFT') AND d.valid_until<date('now','-3 hours') THEN 'EXPIRED' ELSE d.status END||' · '||substr(d.created_at_utc,1,10) evidence,
   bocha_search(d.customer_reference) title,d.id code,coalesce(p.search_name,'') other
   FROM commercial_documents d LEFT JOIN parties p ON p.id=d.customer_id WHERE d.kind=@kind AND d.is_orc=${kind === 'ORC' ? 1 : 0}`;
    if (limited && kind === 'PED') {
      params.unit = currentUnit;
      source += ' AND (d.selling_unit_id IS NULL OR d.selling_unit_id=@unit)';
      if (locations) {
        params.locations = JSON.stringify(actor.locationIds);
        source += ` AND NOT EXISTS (SELECT 1 FROM commercial_lines line WHERE line.document_id=d.id
          AND line.source_location_id IS NOT NULL AND line.source_location_id NOT IN (SELECT value FROM json_each(@locations)))`;
      }
    }
  } else {
    const prep = kind === 'CAJA';
    params.prefix = prep ? 'PED Caja' : kind;
    const unit = limited && currentUnit;
    let scope = '';
    if (unit && (prep || kind === 'REM')) {
      params.unit = unit;
      params.primary = PRIMARY_UNIT_ID;
      scope += ` AND coalesce(${prep ? 'n' : 's'}.business_unit_id,@primary)=@unit`;
    }
    if (locations && (prep || kind === 'REM' || kind === 'TRASLADO')) {
      params.locations = JSON.stringify(actor.locationIds);
      const ids = '(SELECT value FROM json_each(@locations))';
      scope +=
        kind === 'TRASLADO'
          ? ` AND (t.from_location_id IN ${ids} OR t.to_location_id IN ${ids})`
          : ` AND ${prep ? 'n' : 's'}.location_id IN ${ids}`;
    }
    if (/^\d+$/.test(query)) {
      params.number = query.replace(/^0+(?=\d)/, '');
      params.q = params.number;
      scope += ' AND n.number=CAST(@number AS INTEGER)';
    }
    let from = 'prepared_orders n',
      party = 'n.customer_name',
      ref = "''";
    if (!prep) {
      params.kind = noteKinds[kind];
      from =
        'delivery_notes n' +
        (kind === 'REM'
          ? ' JOIN sales s ON s.id=n.sale_id'
          : kind === 'TRASLADO'
            ? ' JOIN stock_transfers t ON t.id=n.transfer_id'
            : '');
      scope += ' AND n.kind=@kind';
      party = "json_extract(n.snapshot_json,'$.recipient')";
      ref = "json_extract(n.snapshot_json,'$.reference')";
    }
    source = `SELECT n.id,@prefix||' '||n.number label,coalesce(${party}||' · ','')||coalesce(nullif(${ref},'')||' · ','')||n.status||' · '||substr(n.created_at_utc,1,10) evidence,
   bocha_search(${party}) title,cast(n.number as text) code,bocha_search(${ref}) other FROM ${from} WHERE 1=1 ${scope}`;
  }
  return db
    .prepare(
      `WITH refs AS (${source})
  SELECT id,label,evidence FROM refs WHERE instr(title,@q)>0 OR instr(code,@q)>0 OR instr(other,@q)>0 OR id=@q
  ORDER BY (title=@q OR code=@q OR other=@q OR id=@q OR substr(id,1,8)=@q) DESC,label COLLATE NOCASE,id LIMIT 6`,
    )
    .all(params) as ReferenceCandidate[];
}

export function lookupReferences(
  input: unknown,
  db: Database.Database,
  actor: User,
  features: FeatureStatus,
): ReferenceGroup[] {
  const { terms } = referenceLookup.parse(input);
  const available = new Set(
    features.features
      .filter((f) => f.enabled && f.available !== false && f.entitled !== false)
      .map((f) => f.key),
  );
  const cache = new Map<string, ReferenceCandidate[]>();
  const unit = available.has('BUSINESS_UNITS')
    ? (actor.businessUnitId ?? PRIMARY_UNIT_ID)
    : PRIMARY_UNIT_ID;
  return terms.map((term) => {
    const kind: Kind = term.kind,
      operation = operations[kind];
    let feature = featureForOperation(operation);
    if (kind === 'REM' || kind === 'REE' || kind === 'TRASLADO')
      feature = deliveryNoteFeatures[noteKinds[kind]];
    if (kind === 'CAJA') feature = 'PREPARED_ORDERS';
    const supplierDocument = kind === 'COT-PROV' || kind === 'PED-PROV';
    if (supplierDocument) feature = 'REPLENISHMENT';
    if (
      !hasPermission(actor.role, operation) ||
      (feature && !available.has(feature)) ||
      (supplierDocument && !available.has('SUPPLIERS_PURCHASES'))
    )
      return { ...term, matches: [], more: false, restricted: true };
    const key = kind + '|' + normalizeSearch(term.query);
    let matches = cache.get(key);
    if (!matches) {
      matches = search(db, term, actor, unit);
      cache.set(key, matches);
    }
    return { ...term, matches: matches.slice(0, 5), more: matches.length > 5, restricted: false };
  });
}
