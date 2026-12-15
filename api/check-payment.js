const { forcePay } = require("../lib/forcepay");

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ success: false, message: "Method tidak diizinkan." });
  }
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const orderId = String(body.order_id || "").trim();
    const trxId = String(body.transaction_id || "").trim();
    if (!orderId && !trxId) return res.status(400).json({ success: false, message: "order_id wajib diisi." });

    const action = process.env.FORCEPAY_STATUS_ACTION || "check-payment";
    const data = await forcePay(action, { order_id: orderId, transaction_id: trxId, id: trxId });

    return res.status(200).json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message || "Gagal cek status." });
  }
};
