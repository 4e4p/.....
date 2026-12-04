import { send, supabaseConfig } from "./_lib.js";

export default function handler(req, res) {
  return send(res, 200, {
    ok: true,
    mode: process.env.ADMIN_PASSWORD ? "secured" : "demo",
    aiConfigured: Boolean(process.env.OPENAI_API_KEY),
    databaseConfigured: Boolean(supabaseConfig()),
    model: process.env.OPENAI_MODEL || "gpt-4o-mini"
  });
}