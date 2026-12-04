import crypto from "node:crypto";

export function send(res, status, payload) {
  res.status(status).setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  return res.end(JSON.stringify(payload));
}

export function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", chunk => {
      raw += chunk;
      if (raw.length > 1_000_000) reject(new Error("Request too large"));
    });
    req.on("end", () => {
      try { resolve(raw ? JSON.parse(raw) : {}); }
      catch { reject(new Error("Invalid JSON")); }
    });
    req.on("error", reject);
  });
}

function secret() {
  return process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD || "";
}

export function makeToken() {
  const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 12;
  const payload = String(exp);
  const sig = crypto.createHmac("sha256", secret()).update(payload).digest("hex");
  return payload + "." + sig;
}

export function isAuthorized(req) {
  const password = process.env.ADMIN_PASSWORD;
  const key = secret();
  if (!password || !key) return false;
  const token = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  const [exp, supplied] = token.split(".");
  if (!exp || !supplied || Number(exp) < Math.floor(Date.now() / 1000)) return false;
  const expected = crypto.createHmac("sha256", key).update(exp).digest("hex");
  const a = Buffer.from(supplied);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function supabaseConfig() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && key ? { url: url.replace(/\/$/, ""), key } : null;
}

export async function dbRequest(table, { method = "GET", query = "", body, prefer } = {}) {
  const cfg = supabaseConfig();
  if (!cfg) throw new Error("Database is not configured. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
  const response = await fetch(`${cfg.url}/rest/v1/${table}${query ? "?" + query : ""}`, {
    method,
    headers: {
      apikey: cfg.key,
      Authorization: `Bearer ${cfg.key}`,
      "Content-Type": "application/json",
      ...(prefer ? { Prefer: prefer } : {})
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {})
  });
  const text = await response.text();
  if (!response.ok) throw new Error(text || `Database request failed (${response.status})`);
  return text ? JSON.parse(text) : null;
}