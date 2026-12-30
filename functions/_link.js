// Link with visionhubeg.com (WordPress). The plugin there calls /api/wp every two minutes: it sends its orders and
// stock, and takes back the changes made on the team page. WordPress stock is the reference once link_mode = 'live'.
export const LINK_SCHEMA = [
  `CREATE TABLE IF NOT EXISTS wp_orders (order_no TEXT PRIMARY KEY, status TEXT NOT NULL, seen TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS wp_stock (sku TEXT PRIMARY KEY, key TEXT, qty INTEGER NOT NULL, uneven INTEGER NOT NULL DEFAULT 0, seen TEXT NOT NULL)`,
  // changes waiting for WordPress: order = set status, delta = add/take pieces, set = exact number of free pieces
  `CREATE TABLE IF NOT EXISTS outbox (id INTEGER PRIMARY KEY AUTOINCREMENT, type TEXT NOT NULL, order_no TEXT, key TEXT, n INTEGER, status TEXT,
    created TEXT NOT NULL, done TEXT, ok INTEGER, note TEXT)`
];
// "AN1016- c1 – EN" and "AN1016- c1" are the same glasses in two languages
export const norm = s => String(s).replace(/[\s\u2010-\u2015-]+EN\s*$/i, "").toLowerCase().replace(/[^a-z0-9]/g, "");
// ids whose SKU on WordPress is not simply id + colour code
const ALIAS = { "an2002-c5": "an2002", "an3288-sg": "an3288" };
export const skuOf = key => { const [id, code] = key.split("|"); return norm((ALIAS[id] || id) + code); };

const LIVE = "(SELECT value FROM settings WHERE name = 'link_mode') = 'live'";
export const queueDelta = (db, key, n, now) => db.prepare(`INSERT INTO outbox (type, key, n, created) SELECT 'delta', ?, ?, ? WHERE ${LIVE}`).bind(key, n, now);
export const queueSet = (db, key, onhand, now) => db.prepare(`INSERT INTO outbox (type, key, n, created) SELECT 'set', ?1, MAX(0, ?2 - COALESCE((SELECT SUM(qty) FROM holds WHERE key = ?1 AND status = 'held'), 0)), ?3 WHERE ${LIVE}`).bind(key, onhand, now);
export const queueOrder = (db, no, status, now) => db.prepare("INSERT INTO outbox (type, order_no, status, created) VALUES ('order', ?, ?, ?)").bind(no, status, now);
export const isWpOrder = async (db, no) => !!await db.prepare("SELECT 1 FROM wp_orders WHERE order_no = ?").bind(no).first();
