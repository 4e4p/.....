import { send, supabaseConfig } from "./_lib.js";

export default function handler(req, res) {
  return send(res, 200, {
    ok: true,
    mode: process.env.ADMIN_PASSWORD ? "secured" : "demo",
    databaseConfigured: Boolean(supabaseConfig())
  });
}