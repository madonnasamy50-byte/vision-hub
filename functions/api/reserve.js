import { init, json, levels, sha, cleanName, saveName } from "../_db.js";
import { queueDelta } from "../_link.js";

// Holds the pieces of a new order or home try-on. Keeps the customer name only; phone and address go to the orders sheet.
export async function onRequestPost({ request, env }) {
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== new URL(request.url).host) return json({ error: "origin" }, 403);
  let b; try { b = await request.json(); } catch { return json({ error: "bad" }, 400); }
  const { no, kind, items } = b || {};
  if (!/^VH-[A-Z0-9]{6}$/.test(no) || !["order", "try"].includes(kind) || !Array.isArray(items) || !items.length || items.length > 30) return json({ error: "bad" }, 400);
  if (kind === "try" && items.length > 5) return json({ error: "bad" }, 400);
  if (items.some(i => typeof i?.key !== "string" || !Number.isInteger(i.qty) || i.qty < 1 || i.qty > 10 || (kind === "try" && i.qty !== 1))) return json({ error: "bad" }, 400);
  if (new Set(items.map(i => i.key)).size !== items.length) return json({ error: "bad" }, 400);
  const db = env.DB; await init(db);

  // One visitor cannot empty the shop: 8 bookings an hour from one address, stored as a daily scrambled code only
  const now = new Date().toISOString();
  const visitor = (await sha(`${now.slice(0, 10)}|${env.CF_PAGES_COMMIT_SHA || ""}|${request.headers.get("cf-connecting-ip") || "local"}`)).slice(0, 16);
  const { n } = await db.prepare("SELECT COUNT(DISTINCT order_no) AS n FROM holds WHERE visitor = ? AND created > ?").bind(visitor, new Date(Date.now() - 36e5).toISOString()).first();
  if (n >= 8) return json({ error: "busy" }, 429);

  try {
    // all pieces or none
    const name = cleanName(b.name);
    await db.batch([...items.map(i => db.prepare("INSERT INTO holds (order_no, kind, key, qty, visitor, created) VALUES (?, ?, ?, ?, ?, ?)").bind(no, kind, i.key, i.qty, visitor, now)), ...items.map(i => queueDelta(db, i.key, -i.qty, now)), ...(name ? [saveName(db, no, name)] : [])]);
    return json({ ok: true });
  } catch (e) {
    if (!String(e).includes("not_enough")) throw e;
    const l = await levels(db);
    return json({ error: "out", out: items.filter(i => (l.free[i.key] || 0) < i.qty + (kind === "try" ? 1 : 0)).map(i => i.key), free: l.free, reserved: l.reserved }, 409);
  }
}
