import { init, json, levels, sha, cleanName, saveName } from "../_db.js";
import { queueDelta, queueSet, queueOrder, isWpOrder } from "../_link.js";

async function allowed(request, db) {
  const key = (request.headers.get("authorization") || "").replace(/^Bearer /, "");
  if (key.length < 20) return false;
  const row = await db.prepare("SELECT value FROM settings WHERE name = 'team_key_sha256'").first();
  return !!row && row.value === await sha(key);
}
async function state(db) {
  const { rows } = await levels(db);
  const { results: holds } = await db.prepare("SELECT order_no, kind, key, qty, status, created, closed FROM holds WHERE status = 'held' OR closed > ? ORDER BY created DESC").bind(new Date(Date.now() - 14 * 864e5).toISOString()).all();
  const { results: names } = await db.prepare("SELECT order_no, name FROM names").all();
  return { stock: rows, holds, names: Object.fromEntries(names.map(x => [x.order_no, x.name])) };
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
    const { results: held } = await db.prepare("SELECT key, qty FROM holds WHERE order_no = ? AND status = 'held'").bind(b.no).all();
    if (!held.length) return json(await state(db));
    const back = held.filter(h => !b.sold.includes(h.key)), wp = await isWpOrder(db, b.no);
    // WordPress puts all pieces back by itself when an order is cancelled; otherwise tell it which ones came back
    const tell = wp && back.length === held.length ? [queueOrder(db, b.no, "cancelled", now)]
      : [...(wp ? [queueOrder(db, b.no, "completed", now)] : []), ...back.map(h => queueDelta(db, h.key, h.qty, now))];
    const st = b.sold.flatMap(k => [
      db.prepare("UPDATE stock SET onhand = MAX(0, onhand - COALESCE((SELECT qty FROM holds WHERE order_no = ?1 AND key = ?2 AND status = 'held'), 0)) WHERE key = ?2").bind(b.no, k),
      db.prepare("UPDATE holds SET status = 'sold', closed = ?3 WHERE order_no = ?1 AND key = ?2 AND status = 'held'").bind(b.no, k, now)
    ]);
    await db.batch([...tell, ...st, db.prepare("UPDATE holds SET status = 'returned', closed = ?2 WHERE order_no = ?1 AND status = 'held'").bind(b.no, now),
      db.prepare("DELETE FROM names WHERE NOT EXISTS (SELECT 1 FROM holds h WHERE h.order_no = names.order_no AND (h.status = 'held' OR h.closed > ?))").bind(new Date(Date.now() - 14 * 864e5).toISOString())]);
  } else if (b.action === "add" && /^[A-Za-z0-9-]{2,20}$/.test(b.no) && typeof b.key === "string") {
    // an order that did not come through this site (old website, phone, branch)
    if (await isWpOrder(db, b.no)) return json({ error: "auto" }, 409);
    const l = await levels(db);
    if (!(l.free[b.key] > 0)) return json({ error: "none_left" }, 409);
    const old = await db.prepare("SELECT kind, status FROM holds WHERE order_no = ?1 ORDER BY (key = ?2) DESC, (status = 'held') ASC").bind(b.no, b.key).all();
    if (old.results.some(x => x.status !== "held")) return json({ error: "closed" }, 409);
    const r = await db.prepare("INSERT OR IGNORE INTO holds (order_no, kind, key, qty, created) VALUES (?, ?, ?, 1, ?)").bind(b.no, old.results[0]?.kind || "order", b.key, now).run();
    if (!r.meta.changes) return json({ error: "exists" }, 409);
    await queueDelta(db, b.key, -1, now).run();
    if (cleanName(b.name)) await saveName(db, b.no, cleanName(b.name)).run();
  } else if (b.action === "set" && typeof b.key === "string" && Number.isInteger(b.onhand) && b.onhand >= 0 && b.onhand < 1000) {
    await db.batch([db.prepare("UPDATE stock SET onhand = ? WHERE key = ?").bind(b.onhand, b.key), queueSet(db, b.key, b.onhand, now)]);
  } else return json({ error: "bad" }, 400);
  return json(await state(db));
}
