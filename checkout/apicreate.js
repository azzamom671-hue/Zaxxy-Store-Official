const crypto = require("crypto");
const { forcePay } = require("../../lib/forcepay");

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed." });

  try {
    const phone = String((req.body && req.body.phone) || "").trim();
    const note = String((req.body && req.body.note) || "").trim().slice(0, 180);
    if (!/^[0-9+ -]{8,20}$/.test(phone)) {
      return res.status(400).json({ error: "Nomor telepon tidak valid." });
    }

    const price = Number(process.env.PRODUCT_PRICE || 70000);
    const invoice = await forcePay("send", { amount: price });
    if (!invoice.invoice_id || !invoice.total_amount || !invoice.qris_image) {
      throw new Error("Respons Forcepay tidak lengkap.");
    }

    res.status(200).json({
      orderToken: crypto.randomUUID(),
      invoiceId: invoice.invoice_id,
      amount: price,
      totalAmount: Number(invoice.total_amount),
      qrisImage: invoice.qris_image,
      expiredTime: invoice.expired_time || null,
      sandbox: Boolean(invoice.sandbox),
      sandboxPayUrl: invoice.sandbox_pay_url || null,
      phone,
      note
    });
  } catch (err) {
    res.status(502).json({ error: err.message || "Gagal membuat invoice." });
  }
};
