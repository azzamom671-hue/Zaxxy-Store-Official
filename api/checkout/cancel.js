const { forcePay } = require("../../lib/forcepay");

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed." });

  try {
    const invoice = String((req.body && req.body.invoice) || "").trim();
    if (!invoice) return res.status(400).json({ error: "Invoice tidak valid." });
    const result = await forcePay("cancel", { invoice });
    res.status(200).json({ success: true, result });
  } catch (err) {
    res.status(502).json({ error: err.message || "Tidak dapat membatalkan invoice." });
  }
};
