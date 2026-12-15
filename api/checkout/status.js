const { forcePay } = require("../../lib/forcepay");

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed." });

  try {
    const invoice = String(req.query.invoice || "").trim();
    const expectedAmount = Number(req.query.amount || 0);
    if (!invoice || !Number.isFinite(expectedAmount) || expectedAmount <= 0) {
      return res.status(400).json({ error: "Invoice tidak valid." });
    }

    const result = await forcePay("check", { invoice });
    let status = "PENDING";
    if (result.status === "OK" && result.paid === true && !result.sandbox &&
        !result.simulated && Number(result.total_amount) === expectedAmount) {
      status = "PAID";
    } else if (result.status === "CANCELLED" || result.cancelled) {
      status = "CANCELLED";
    } else if (result.status === "EXP" || result.terminal) {
      status = "EXPIRED";
    } else if (result.status === "SIMULATED_PAID" || result.simulated) {
      status = "SANDBOX_PAID";
    }

    res.status(200).json({ status, totalAmount: expectedAmount });
  } catch (err) {
    res.status(502).json({ error: err.message || "Gagal mengecek pembayaran." });
  }
};
