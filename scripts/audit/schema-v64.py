"""Compare read plans on a private copy of the synthetic profile B fixture."""
import pathlib
import sqlite3
import statistics
import sys
import time

root = pathlib.Path(__file__).resolve().parents[2]
fixture = pathlib.Path(sys.argv[1]).resolve()
db = sqlite3.connect(":memory:", cached_statements=0)
if not fixture.is_file() or any(pathlib.Path(str(fixture) + suffix).exists() for suffix in ("-wal", "-journal")):
    sys.exit("Usar un fixture cerrado y consolidado")
with sqlite3.connect(fixture.as_uri() + "?mode=ro&immutable=1", uri=True) as source:
    source.backup(db)
version = db.execute("SELECT max(version) FROM schema_migrations").fetchone()[0]
if version == 63:
    db.executescript((root / "src/worker/db/migrations/064_document_lists.sql").read_text())
elif version != 64:
    sys.exit("Se requiere un fixture v63 o v64")
if db.execute("SELECT count(*) FROM commercial_lines").fetchone()[0]:
    sys.exit("Usar el perfil sintético B sin documentos comerciales")
db.execute("PRAGMA foreign_keys=ON")


def measure(sql, args=()):
    plan = db.execute("EXPLAIN QUERY PLAN " + sql, args).fetchall()
    result = db.execute(sql, args).fetchall()
    samples = []
    for _ in range(9):
        start = time.perf_counter()
        current = db.execute(sql, args).fetchall()
        samples.append((time.perf_counter() - start) * 1000)
        assert current == result
    print(f"{statistics.median(samples):.3f} ms", *[row[3] for row in plan], sep=" | ")
    return result


print("SQLite", sqlite3.sqlite_version)
cursor = db.execute("SELECT search_name,id FROM products WHERE active=1 ORDER BY search_name,id LIMIT 1 OFFSET 24000").fetchone()
if not cursor:
    sys.exit("Usar el perfil B con al menos 24.001 productos activos")
page = "SELECT id FROM products WHERE active=1 AND {} ORDER BY search_name,id LIMIT 51"
print("Página profunda de productos")
assert measure(page.format("(search_name>? OR (search_name=? AND id>?))"), (cursor[0], *cursor)) == measure(page.format("(search_name,id)>(?,?)"), cursor)

db.execute("""INSERT INTO commercial_documents(id,kind,status,operation_key,payload_hash,created_at_utc,actor_id)
SELECT 'audit','ORDER','CONFIRMED','audit','audit','2026-12-08',id FROM users LIMIT 1""")
db.execute("""INSERT INTO commercial_lines(id,document_id,position,product_id,product_name,unit,quantity_base,unit_price_cents)
SELECT 'audit-'||rowid,'audit',rowid,id,name,sale_unit,10000,price_cents FROM products ORDER BY rowid LIMIT 20000""")
db.execute("""INSERT INTO stock_reservations(id,line_id,location_id,quantity_base)
SELECT id,id,(SELECT id FROM locations LIMIT 1),1 FROM commercial_lines""")
line = db.execute("SELECT id FROM commercial_lines ORDER BY position DESC LIMIT 1").fetchone()
reserve = "SELECT sum(quantity_base) FROM stock_reservations WHERE line_id=?"
print("Reserva por renglón")
before = measure(reserve, line)
db.execute("CREATE INDEX audit_reservation_line ON stock_reservations(line_id)")
assert before == measure(reserve, line)
print("Líneas por documento, antes y después de retirar el duplicado")
lines = "SELECT id FROM commercial_lines WHERE document_id=? ORDER BY position LIMIT 101"
before = measure(lines, ("audit",))
db.execute("DROP INDEX commercial_lines_document")
assert before == measure(lines, ("audit",))
db.close()
