import { send, readBody, isAuthorized, dbRequest, supabaseConfig } from "./_lib.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed." });
  if (!isAuthorized(req)) return send(res, 401, { error: "Sign in again before using the assistant." });
  if (!process.env.OPENAI_API_KEY) return send(res, 503, { error: "AI is not connected yet. Add OPENAI_API_KEY in your Vercel environment variables." });

  try {
    const body = await readBody(req);
    const messages = Array.isArray(body.messages) ? body.messages.slice(-16) : [];
    if (!messages.length) return send(res, 400, { error: "Write a message first." });

    let storeContext = "Live store database is not connected.";
    if (supabaseConfig()) {
      try {
        const [products, orders] = await Promise.all([
          dbRequest("products", { query: "select=name,sku,price,stock,status&limit=100" }),
          dbRequest("orders", { query: "select=customer,product,amount,status,created_at&order=created_at.desc&limit=100" })
        ]);
        storeContext = JSON.stringify({ products, orders });
      } catch (error) {
        storeContext = "Database connection error: " + error.message;
      }
    }

    const system = `You are GameNest's admin assistant. Help with store operations, product pricing, order summaries, and customer support drafts. Be concise, accurate, and never claim to have changed data unless an API action actually did so. You cannot directly modify records from chat; use the dashboard controls for changes. If live data is missing, say so clearly.\n\nCurrent store data:\n${storeContext}`;
    const response = await fetch(process.env.OPENAI_BASE_URL || "https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        messages: [{ role: "system", content: system }, ...messages.filter(m => ["user", "assistant"].includes(m.role)).map(m => ({ role: m.role, content: String(m.content || "").slice(0, 6000) }))],
        temperature: 0.4
      })
    });
    const data = await response.json();
    if (!response.ok) return send(res, response.status, { error: data.error?.message || "AI provider request failed." });
    return send(res, 200, { reply: data.choices?.[0]?.message?.content || "I couldn't generate a reply." });
  } catch (error) {
    return send(res, 500, { error: error.message || "Assistant request failed." });
  }
}