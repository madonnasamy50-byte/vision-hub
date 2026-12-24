import { init, json, levels, sha } from "../_db.js";

async function allowed(request, db) {
  const key = (request.headers.get("authorization") || "").replace(/^Bearer /, "");
  if (key.length < 20) return false;
  const row = await db.prepare("SELECT value FROM settings WHERE name = 'team_key_sha256'").first();
  return !!row && row.value === await sha(key);
}
async function state(db) {
  const { rows } = await levels(db);
  const { results: holds } = await db.prepare("SELECT order_no, kind, key, qty, status, created, closed FROM holds WHERE status = 'held' OR closed > ? ORDER BY created DESC").bind(new Date(Date.now() - 14 * 864e5).toISOString()).all();
  return { stock: rows, holds };
}
export async function onRequest({ request, env }) {
  const db = env.DB; await init(db);
  if (!await allowed(request, db)) return json({ error: "key" }, 401);
  if (request.method === "GET") return json(await state(db));
  if (request.method !== "POST") return json({ error: "method" }, 405);
  let b; try { b = await request.json(); } catch { return json({ error: "bad" }, 400); }
  const now = new Date().toISOString();
  if (b.action === "close" && typeof b.no === "string" && Array.isArray(b.sold)) {
    // sold pieces leave the shop; everything else in the order goes back on sale
    const st = b.sold.flatMap(k => [
      db.prepare("UPDATE stock SET onhand = MAX(0, onhand - COALESCE((SELECT qty FROM holds WHERE order_no = ?1 AND key = ?2 AND status = 'held'), 0)) WHERE key = ?2").bind(b.no, k),
      db.prepare("UPDATE holds SET status = 'sold', closed = ?3 WHERE order_no = ?1 AND key = ?2 AND status = 'held'").bind(b.no, k, now)
    ]);
    await db.batch([...st, db.prepare("UPDATE holds SET status = 'returned', closed = ?2 WHERE order_no = ?1 AND status = 'held'").bind(b.no, now)]);
  } else if (b.action === "set" && typeof b.key === "string" && Number.isInteger(b.onhand) && b.onhand >= 0 && b.onhand < 1000) {
    await db.prepare("UPDATE stock SET onhand = ? WHERE key = ?").bind(b.onhand, b.key).run();
  } else return json({ error: "bad" }, 400);
  return json(await state(db));
}
