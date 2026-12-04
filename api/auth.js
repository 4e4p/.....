import { send, readBody, makeToken } from "./_lib.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed" });
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return send(res, 503, { error: "ADMIN_PASSWORD is not configured. Local demo mode is available in the browser." });
  try {
    const body = await readBody(req);
    const supplied = Buffer.from(String(body.password || ""));
    const expected = Buffer.from(password);
    const crypto = await import("node:crypto");
    if (supplied.length !== expected.length || !crypto.timingSafeEqual(supplied, expected)) {
      return send(res, 401, { error: "Incorrect password." });
    }
    return send(res, 200, { token: makeToken(), expiresIn: 43200 });
  } catch (error) {
    return send(res, 400, { error: error.message || "Invalid request." });
  }
}