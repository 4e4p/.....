import { send, readBody, isAuthorized, dbRequest, supabaseConfig } from "./_lib.js";

const allowed = new Set(["products", "orders"]);

export default async function handler(req, res) {
  if (!isAuthorized(req)) return send(res, 401, { error: "Sign in again to use the live store database." });
  if (!supabaseConfig()) return send(res, 503, { error: "Database is not configured." });

  const table = String(req.query?.type || "");
  if (!allowed.has(table)) return send(res, 400, { error: "Choose products or orders." });

  try {
    if (req.method === "GET") {
      const rows = await dbRequest(table, {
        query: table === "orders" ? "select=*&order=created_at.desc&limit=200" : "select=*&order=updated_at.desc&limit=200"
      });
      return send(res, 200, { rows });
    }

    const body = await readBody(req);
    if (req.method === "POST") {
      const allowedFields = table === "products"
        ? ["name", "sku", "price", "stock", "status"]
        : ["customer", "product", "amount", "status"];
      const clean = Object.fromEntries(allowedFields.filter(k => body[k] !== undefined).map(k => [k, body[k]]));
      if (!Object.keys(clean).length) return send(res, 400, { error: "No valid fields supplied." });
      const rows = await dbRequest(table, { method: "POST", body: clean, prefer: "return=representation" });
      return send(res, 201, { rows });
    }

    if (req.method === "PATCH") {
      const id = String(body.id || "");
      if (!id) return send(res, 400, { error: "A row id is required." });
      const allowedFields = table === "products"
        ? ["name", "sku", "price", "stock", "status"]
        : ["customer", "product", "amount", "status"];
      const clean = Object.fromEntries(allowedFields.filter(k => body[k] !== undefined).map(k => [k, body[k]]));
      if (!Object.keys(clean).length) return send(res, 400, { error: "No valid fields supplied." });
      if (table === "products") clean.updated_at = new Date().toISOString();
      const rows = await dbRequest(table, { method: "PATCH", query: `id=eq.${encodeURIComponent(id)}`, body: clean, prefer: "return=representation" });
      return send(res, 200, { rows });
    }

    if (req.method === "DELETE") {
      const id = String(body.id || "");
      if (!id) return send(res, 400, { error: "A row id is required." });
      await dbRequest(table, { method: "DELETE", query: `id=eq.${encodeURIComponent(id)}` });
      return send(res, 200, { ok: true });
    }

    return send(res, 405, { error: "Method not allowed." });
  } catch (error) {
    return send(res, 500, { error: error.message || "Store request failed." });
  }
}