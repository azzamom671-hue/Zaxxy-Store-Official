require("dotenv").config();
const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = Number(process.env.PORT || 3000);
const PRICE = Number(process.env.PRODUCT_PRICE || 70000);
const FORCEPAY_BASE = String(process.env.FORCEPAY_BASE || "").replace(/\/+$/, "");
const API_KEY = process.env.FORCEPAY_API_KEY || "";
const WEBSITE_URL = (process.env.WEBSITE_URL || "").trim();
const DATA_DIR = path.join(__dirname, "data");
const DB_FILE = path.join(DATA_DIR, "orders.json");

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, "{}");

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

function readOrders() {
  try { return JSON.parse(fs.readFileSync(DB_FILE, "utf8") || "{}"); }
  catch { return {}; }
}
function writeOrders(data) {
  const tmp = DB_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, DB_FILE);
}
function safeError(err) {
  return err && err.message ? err.message : "Terjadi kesalahan.";
}
async function forcePay(action, body, method = "POST") {
  if (!API_KEY) throw new Error("API key belum dipasang di environment server.");
  if (!FORCEPAY_BASE || FORCEPAY_BASE.includes("ISI-DOMAIN")) {
    throw new Error("FORCEPAY_BASE belum diatur. Isi domain Forcepay pada file .env.");
  }
  const headers = { "x-api-key": API_KEY, "Accept": "application/json" };
  if (WEBSITE_URL) headers.Origin = WEBSITE_URL;
  const options = { method, headers, signal: AbortSignal.timeout(15000) };
  if (method !== "GET" && body) {
    headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }
  const response = await fetch(`${FORCEPAY_BASE}/api/tools/${action}`, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.success) {
    throw new Error(data.message || `Forcepay gagal (HTTP ${response.status}).`);
  }
  return data;
}

app.get("/api/config", (_req, res) => {
  res.json({ product: "GBOX / ESIGN iOS", price: PRICE, currency: "IDR" });
});

app.post("/checkout/create", async (req, res) => {
  try {
    const phone = String(req.body.phone || "").trim();
    const note = String(req.body.note || "").trim().slice(0, 180);
    if (!/^[0-9+ -]{8,20}$/.test(phone)) {
      return res.status(400).json({ error: "Nomor WhatsApp/telepon tidak valid." });
    }
    const invoice = await forcePay("send", { amount: PRICE });
    if (!invoice.invoice_id || !invoice.total_amount || !invoice.qris_image) {
      throw new Error("Respons Forcepay tidak lengkap. Silakan coba lagi.");
    }
    const orderId = crypto.randomUUID();
    const orders = readOrders();
    orders[orderId] = {
      orderId, invoiceId: invoice.invoice_id, phone, note,
      product: "GBOX / ESIGN iOS", amount: PRICE,
      totalAmount: Number(invoice.total_amount),
      status: "PENDING", sandbox: Boolean(invoice.sandbox),
      createdAt: new Date().toISOString(),
      expiredTime: invoice.expired_time || null,
      processed: false
    };
    writeOrders(orders);
    res.json({
      orderId, invoiceId: invoice.invoice_id,
      amount: PRICE, totalAmount: Number(invoice.total_amount),
      qrisImage: invoice.qris_image, expiredTime: invoice.expired_time || null,
      sandbox: Boolean(invoice.sandbox),
      sandboxPayUrl: invoice.sandbox_pay_url || null
    });
  } catch (err) {
    res.status(502).json({ error: safeError(err) });
  }
});

app.get("/checkout/status", async (req, res) => {
  try {
    const orderId = String(req.query.orderId || "");
    const orders = readOrders();
    const order = orders[orderId];
    if (!order) return res.status(404).json({ error: "Pesanan tidak ditemukan." });

    if (order.status === "PAID" || order.status === "CANCELLED" || order.status === "EXPIRED") {
      return res.json({ status: order.status, totalAmount: order.totalAmount });
    }

    const check = await forcePay("check", { invoice: order.invoiceId });
    // Hanya status pembayaran nyata yang diterima sebagai lunas.
    if (check.status === "OK" && check.paid === true && !check.sandbox &&
        !check.simulated && Number(check.total_amount) === order.totalAmount) {
      order.status = "PAID";
      order.paidAt = check.paid_at || new Date().toISOString();
      // Tandai hanya sekali. Pengiriman produk/aktivasi belum otomatis dikonfigurasi.
      if (!order.processed) order.processed = true;
    } else if (check.status === "CANCELLED" || check.cancelled) {
      order.status = "CANCELLED";
    } else if (check.status === "EXP" || check.terminal) {
      order.status = "EXPIRED";
    } else if (check.status === "SIMULATED_PAID" || check.simulated) {
      order.status = "SANDBOX_PAID";
    }
    writeOrders(orders);
    res.json({ status: order.status, totalAmount: order.totalAmount });
  } catch (err) {
    res.status(502).json({ error: safeError(err) });
  }
});

app.post("/checkout/cancel", async (req, res) => {
  try {
    const orderId = String(req.body.orderId || "");
    const orders = readOrders();
    const order = orders[orderId];
    if (!order) return res.status(404).json({ error: "Pesanan tidak ditemukan." });
    if (order.status !== "PENDING") {
      return res.status(400).json({ error: "Pesanan tidak lagi menunggu pembayaran." });
    }
    await forcePay("cancel", { invoice: order.invoiceId });
    order.status = "CANCELLED";
    writeOrders(orders);
    res.json({ success: true, status: order.status });
  } catch (err) {
    res.status(502).json({ error: safeError(err) });
  }
});

app.listen(PORT, () => {
  console.log(`Zaxxy Store berjalan di http://localhost:${PORT}`);
});
