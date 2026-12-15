# Toko Gbox / E-Sign

## Struktur
- `index.html`  → halaman produk + checkout
- `gbox.png`    → TARUH GAMBAR PRODUK DI SINI (root, sejajar index.html)
- `api/`        → serverless function Vercel (API key aman di server)
- `lib/forcepay.js` → helper Forcepay

## Deploy ke Vercel
1. Upload semua file ke GitHub, lalu Import di Vercel.
2. Settings → Environment Variables:
   - `FORCEPAY_BASE`          = domain dasar API Forcepay (tanpa slash di akhir)
   - `FORCEPAY_API_KEY`       = API key Forcepay
   - `WEBSITE_URL`            = https://domain-kamu.vercel.app
   - `FORCEPAY_CREATE_ACTION` = nama action buat transaksi (default: create-payment)
   - `FORCEPAY_STATUS_ACTION` = nama action cek status (default: check-payment)
3. Redeploy.
