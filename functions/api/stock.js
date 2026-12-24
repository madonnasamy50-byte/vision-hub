import { init, json, levels } from "../_db.js";
export async function onRequestGet({ env }) {
  await init(env.DB);
  const { free, reserved } = await levels(env.DB);
  return json({ free, reserved });
}
