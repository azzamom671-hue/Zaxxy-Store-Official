const BASE = String(process.env.FORCEPAY_BASE || "").replace(/\/+$/, "");
const KEY = process.env.FORCEPAY_API_KEY || "";
const WEBSITE_URL = (process.env.WEBSITE_URL || "").trim();

async function forcePay(action, body) {
  if (!KEY) throw new Error("FORCEPAY_API_KEY belum diatur di Vercel Environment Variables.");
  if (!BASE || BASE.includes("ISI-DOMAIN")) {
    throw new Error("FORCEPAY_BASE belum diatur. Isi domain dasar API Forcepay di Vercel.");
  }

  const headers = {
    "x-api-key": KEY,
    "Accept": "application/json",
    "Content-Type": "application/json"
  };
  if (WEBSITE_URL) headers.Origin = WEBSITE_URL;

  const response = await fetch(`${BASE}/api/tools/${action}`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.success) {
    throw new Error(data.message || `Forcepay gagal (HTTP ${response.status}).`);
  }
  return data;
}

module.exports = { forcePay };

