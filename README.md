# Zaxxy Store

Website katalog satu produk: GBOX / ESIGN iOS — Rp70.000.

## Menjalankan secara lokal
1. Install Node.js 18 atau lebih baru.
2. Ekstrak ZIP, lalu buka terminal di folder proyek.
3. Jalankan `npm install`.
4. Salin `.env.example` menjadi `.env`.
5. Isi `FORCEPAY_BASE`, `FORCEPAY_API_KEY`, `WEBSITE_URL`, dan `STORE_ORIGIN`.
6. Jalankan `npm start`.
7. Buka `http://localhost:3000`.

## Konfigurasi Forcepay yang wajib
- `FORCEPAY_BASE`: domain API Forcepay Anda (panduan ZIP tidak menyebutkan domain dasar; jangan menebaknya).
- `FORCEPAY_API_KEY`: simpan hanya di `.env` server, jangan pernah di HTML/JavaScript browser.
- `WEBSITE_URL`: domain website yang sudah didaftarkan di menu API / IP Forcepay.
- Daftarkan domain website di panel Forcepay; untuk website, panduan menyatakan IP VPS tidak perlu diisi.

## Catatan penting sebelum live
- Uji dulu dengan Sandbox, lalu pindah ke mode Real setelah pengujian berhasil.
- Backend memverifikasi status melalui `/api/tools/check`; hanya `status=OK`, `paid=true`, bukan sandbox, dan nominal cocok yang diterima sebagai lunas.
- Status `SIMULATED_PAID` tidak dianggap pembayaran nyata.
- Proyek ini mencatat status pembayaran. Otomatisasi pengiriman/aktivasi sertifikat belum dibuat karena belum ada API atau prosedur aktivasi produk yang diberikan.
- Untuk penggunaan produksi, gunakan HTTPS, database persisten (bukan file JSON), rate limiting, validasi tambahan, dan mekanisme pemenuhan pesanan idempoten.
- Jika API key yang pernah dikirim di chat merupakan key aktif, rotasi/ganti key di panel Forcepay sebelum dipakai di website.
