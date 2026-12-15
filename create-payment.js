const { forcePay } = require("../lib/forcepay");

// Harga ditentukan di server, bukan dari browser (anti-manipulasi).
const PRICE = 70000;
const PRODUCT = "Gbox / E-Sign";

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ success: false, message: "Method tidak diizinkan." });
  }
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const name = String(body.name || "").trim().slice(0, 60);
    const contact = String(body.contact || "").trim().slice(0, 80);
    if (name.length < 2) return res.status(400).json({ success: false, message: "Nama minimal 2 karakter." });
    if (contact.length < 5) return res.status(400).json({ success: false, message: "Isi nomor WhatsApp atau email yang valid." });

    const orderId = "GBX" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
    const action = process.env.FORCEPAY_CREATE_ACTION || "create-payment";

    const data = await forcePay(action, {
      amount: PRICE,
      order_id: orderId,
      product: PRODUCT,
      customer_name: name,
      customer_contact: contact
    });

    return res.status(200).json({ success: true, order_id: orderId, amount: PRICE, data });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message || "Gagal membuat pembayaran." });
  }
};
