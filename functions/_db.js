import { STOCK, HOLDS } from "./_seed.js";
import { LINK_SCHEMA } from "./_link.js";

export const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});
export const cleanName = s => typeof s === "string" ? s.replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80) : "";
export const saveName = (db, no, name) => db.prepare("INSERT OR REPLACE INTO names (order_no, name) VALUES (?, ?)").bind(no, name);
export const sha = async s => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, "0")).join("");

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS settings (name TEXT PRIMARY KEY, value TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS stock (key TEXT PRIMARY KEY, onhand INTEGER NOT NULL CHECK (onhand >= 0))`,
  `CREATE TABLE IF NOT EXISTS holds (order_no TEXT NOT NULL, kind TEXT NOT NULL, key TEXT NOT NULL, qty INTEGER NOT NULL CHECK (qty > 0),
    status TEXT NOT NULL DEFAULT 'held', visitor TEXT, created TEXT NOT NULL, closed TEXT, PRIMARY KEY (order_no, key))`,
  // Customer name only, for the team page. Removed 14 days after the order is closed.
  `CREATE TABLE IF NOT EXISTS names (order_no TEXT PRIMARY KEY, name TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS holds_open ON holds (status, key)`,
  // The database itself refuses a booking when pieces run out, so two customers can never take the same one.
  // A home try-on must leave one piece in the shop: the last piece is for buying only.
  `CREATE TRIGGER IF NOT EXISTS holds_enough BEFORE INSERT ON holds WHEN NEW.status = 'held' AND NEW.visitor IS NOT NULL AND
    COALESCE((SELECT onhand FROM stock WHERE key = NEW.key), 0) - COALESCE((SELECT SUM(qty) FROM holds WHERE key = NEW.key AND status = 'held'), 0)
      < NEW.qty + (NEW.kind = 'try')
    BEGIN SELECT RAISE(ABORT, 'not_enough'); END`
];

let ready = false;
export async function init(db) {
  if (ready) return;
  await db.batch([...SCHEMA, ...LINK_SCHEMA].map(s => db.prepare(s)));
  const { n } = await db.prepare("SELECT COUNT(*) AS n FROM stock").first();
  if (!n) await db.batch([
    ...Object.entries(STOCK).map(([k, q]) => db.prepare("INSERT OR IGNORE INTO stock (key, onhand) VALUES (?, ?)").bind(k, q)),
    ...HOLDS.map(([no, kind, key, at]) => db.prepare("INSERT OR IGNORE INTO holds (order_no, kind, key, qty, created) VALUES (?, ?, ?, 1, ?)").bind(no, kind, key, at))
  ]);
  ready = true;
}

/* free = pieces a customer can still take; reserved = colours whose remaining pieces are all out with other customers */
export async function levels(db) {
  const { results } = await db.prepare(`SELECT s.key, s.onhand, COALESCE(h.q, 0) AS held FROM stock s
    LEFT JOIN (SELECT key, SUM(qty) AS q FROM holds WHERE status = 'held' GROUP BY key) h ON h.key = s.key`).all();
  const free = {}, reserved = [];
  for (const r of results) { free[r.key] = Math.max(0, r.onhand - r.held); if (!free[r.key] && r.onhand > 0) reserved.push(r.key); }
  return { free, reserved, rows: results };
}
