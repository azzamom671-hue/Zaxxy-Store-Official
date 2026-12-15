# Zaxxy Store — Vercel deployment

Versi ini menggunakan Vercel Serverless Functions. Tidak memakai `app.listen()` dan tidak menyimpan order di filesystem serverless.

## Deploy ke Vercel
1. Upload/push seluruh isi folder ini ke GitHub.
2. Import repository di Vercel.
3. Framework Preset: Other.
4. Root Directory: folder proyek (yang berisi `vercel.json`, `api/`, dan `public/`).
5. Tambahkan Environment Variables:
   - `FORCEPAY_BASE`: domain dasar API Forcepay yang benar dari dokumentasi/dashboard.
   - `FORCEPAY_API_KEY`: API key baru. Jangan gunakan key yang sudah terpapar di chat.
   - `WEBSITE_URL`: URL deployment, misalnya `https://nama-project.vercel.app`.
   - `PRODUCT_PRICE`: `70000`.
6. Daftarkan domain website yang sama di panel Forcepay jika diminta.
7. Redeploy setelah mengisi Environment Variables.

## Catatan
- File HTML ada di `public/index.html`.
- API serverless ada di `api/checkout/`.
- `FORCEPAY_BASE` sengaja tidak ditebak. Jika salah, invoice tidak akan dibuat.
- Periksa Vercel > Project > Logs jika masih ada 500.
- Status simulasi/sandbox tidak dianggap pembayaran nyata.
- Sistem ini membuat invoice, mengecek, dan membatalkan invoice. Otomatisasi aktivasi/pengiriman produk belum disambungkan karena belum ada endpoint aktivasi yang diberikan.
- Untuk pembayaran live, uji alur lengkap dengan nominal kecil dan HTTPS terlebih dahulu.
