import { init, json, sha, cleanName, saveName } from "../_db.js";
import { norm, skuOf } from "../_link.js";

export async function onRequestPost({ request, env }) {
  const db = env.DB; await init(db);
  const auth = (request.headers.get("authorization") || request.headers.get("x-vh-key") || "").replace(/^Bearer /, "");
  const row = await db.prepare("SELECT value FROM settings WHERE name = 'wp_key_sha256'").first();
  if (auth.length < 20 || !row || row.value !== await sha(auth)) return json({ error: "key" }, 401);
  let b; try { b = await request.json(); } catch { return json({ error: "bad" }, 400); }
  const now = new Date().toISOString(), arr = x => Array.isArray(x) ? x : [];

  // 1. what WordPress has finished
  const acks = arr(b.acks).filter(a => Number.isInteger(a?.id)).slice(0, 200);
  if (acks.length) await db.batch(acks.map(a => db.prepare("UPDATE outbox SET done = ?, ok = ?, note = ? WHERE id = ? AND done IS NULL").bind(now, a.ok ? 1 : 0, String(a.note || "").slice(0, 200), a.id)));

  const keys = (await db.prepare("SELECT key FROM stock").all()).results.map(r => r.key);
  const bySku = Object.fromEntries(keys.map(k => [skuOf(k), k]));
  const { results: open } = await db.prepare("SELECT * FROM outbox WHERE done IS NULL ORDER BY id").all();
  const busyOrders = new Set(open.filter(x => x.type === "order").map(x => x.order_no));
  const { results: holds } = await db.prepare("SELECT order_no, key, qty, status FROM holds").all();

  // 2. orders: held while their pieces are out of stock, then sold or returned
  const st = [], lost = [];
  for (const o of arr(b.orders).slice(0, 300)) {
    const no = String(o?.no || ""); if (!/^\d{1,12}$/.test(no) || !["held", "sold", "returned"].includes(o.state)) continue;
    st.push(db.prepare("INSERT INTO wp_orders (order_no, status, seen) VALUES (?1, ?2, ?3) ON CONFLICT (order_no) DO UPDATE SET status = ?2, seen = ?3").bind(no, String(o.status || "").slice(0, 30), now));
    if (busyOrders.has(no)) continue;                       // a change from the team page is still on its way
    const mine = holds.filter(h => h.order_no === no), want = {};
    for (const [sku, qty] of arr(o.items)) { const k = bySku[norm(sku)]; if (k && qty > 0) want[k] = (want[k] || 0) + Math.floor(qty); else if (!k) lost.push(sku); }
    if (!mine.length && o.state === "returned") continue;
    const name = cleanName(o.name); if (name && (o.state === "held" || mine.length)) st.push(saveName(db, no, name));
    const at = Number.isFinite(Date.parse(o.created)) ? new Date(o.created).toISOString() : now;
    if (o.state === "held") for (const [k, q] of Object.entries(want))
      st.push(db.prepare("INSERT INTO holds (order_no, kind, key, qty, created) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT (order_no, key) DO UPDATE SET status = 'held', closed = NULL, qty = ?4 WHERE status = 'returned' OR qty <> ?4").bind(no, o.kind === "try" ? "try" : "order", k, q, at));
    else if (mine.some(h => h.status === "held")) {
      if (o.state === "sold") st.push(db.prepare("UPDATE stock SET onhand = MAX(0, onhand - COALESCE((SELECT qty FROM holds WHERE order_no = ?1 AND key = stock.key AND status = 'held'), 0)) WHERE key IN (SELECT key FROM holds WHERE order_no = ?1 AND status = 'held')").bind(no));
      st.push(db.prepare("UPDATE holds SET status = ?2, closed = ?3 WHERE order_no = ?1 AND status = 'held'").bind(no, o.state, now));
    }
  }
  if (st.length) await db.batch(st);

  // 3. stock: WordPress is right, except for colours with a change still on its way there
  const live = (await db.prepare("SELECT value FROM settings WHERE name = 'link_mode'").first())?.value === "live";
  const busy = new Set(open.filter(x => x.key).map(x => x.key));
  holds.filter(h => busyOrders.has(h.order_no)).forEach(h => busy.add(h.key));
  const rows = arr(b.stock).filter(x => Array.isArray(x) && Number.isInteger(x[1])).slice(0, 2000).map(([sku, qty, uneven]) => ({ sku: norm(sku), qty: Math.max(0, qty), uneven: uneven ? 1 : 0 }));
  if (rows.length) {
    const s2 = rows.map(r => db.prepare("INSERT INTO wp_stock (sku, key, qty, uneven, seen) VALUES (?1, ?2, ?3, ?4, ?5) ON CONFLICT (sku) DO UPDATE SET key = ?2, qty = ?3, uneven = ?4, seen = ?5").bind(r.sku, bySku[r.sku] || null, r.qty, r.uneven, now));
    if (live) for (const r of rows) { const k = bySku[r.sku]; if (k && !busy.has(k))
      // not if a customer or the team changed this colour after "open" was read
      s2.push(db.prepare("UPDATE stock SET onhand = ?2 + COALESCE((SELECT SUM(qty) FROM holds WHERE key = ?1 AND status = 'held'), 0) WHERE key = ?1 AND NOT EXISTS (SELECT 1 FROM outbox WHERE key = ?1 AND done IS NULL)").bind(k, r.qty)); }
    for (let i = 0; i < s2.length; i += 90) await db.batch(s2.slice(i, i + 90));
  }
  await db.batch([
    db.prepare("INSERT OR REPLACE INTO settings (name, value) VALUES ('wp_last_seen', ?)").bind(now),
    db.prepare("INSERT OR REPLACE INTO settings (name, value) VALUES ('wp_unmatched', ?)").bind(JSON.stringify([...new Set(lost)].slice(0, 50)))
  ]);
  const { results: next } = await db.prepare("SELECT id, type, order_no, key, n, status FROM outbox WHERE done IS NULL ORDER BY id LIMIT 50").all();
  return json({ commands: next.map(c => ({ id: c.id, type: c.type, no: c.order_no, status: c.status, n: c.n, sku: c.key ? skuOf(c.key) : null })) });
}
