# Setup Backend Verifikasi Pembayaran & Private Download

Folder ini berisi 2 file backend tanpa secret (semua kunci & ID disimpan di dashboard masing-masing):
1. `Code.gs` — Google Apps Script Web App (upload bukti ke Drive, catat ke Google Sheets, verifikasi struk pakai Gemini Vision, buat signed download link 24 jam, kirim email, dan kirim ulang link).
2. `worker.js` + `wrangler.toml` — Cloudflare Worker gratis untuk streaming file `.zip` dari repo GitHub private `ashrovy/ashrovy-skill-files`.

---

## Langkah 1 — Upload File `.zip` ke Repo GitHub Private

1. Buka repo private `https://github.com/ashrovy/ashrovy-skill-files`.
2. Upload paket skill kamu ke repo tersebut:
   ```text
   blog-engine.zip
   ```
3. Buat **Fine-grained Personal Access Token** di GitHub (`Settings → Developer settings → Personal access tokens → Fine-grained tokens`):
   - **Repository access**: Only select repositories → `ashrovy/ashrovy-skill-files`
   - **Permissions → Repository permissions → Contents**: `Read-only`
   - Simpan token-nya (untuk Langkah 2).

---

## Langkah 2 — Deploy Cloudflare Worker (Gratis)

Dari folder `scripts/payment-backend/`:

```bash
npx wrangler login
npx wrangler secret put GITHUB_TOKEN      # paste Fine-grained PAT dari Langkah 1
npx wrangler secret put DOWNLOAD_SECRET   # buat string acak panjang (mis. 40 karakter), catat untuk Langkah 3
npx wrangler deploy
```

Catat URL Worker yang muncul (contoh: `https://ashrovy-skill-downloads.<subdomain>.workers.dev`).

---

## Langkah 3 — Deploy Google Apps Script Web App

1. Buka spreadsheet **Konfirmasi Pembayaran (Responses)**.
2. Klik menu **Extensions → Apps Script**.
3. Hapus isi default, lalu copy-paste seluruh isi `Code.gs` ke editor.
4. Klik **Project Settings (ikon roda gigi) → Script Properties → Add script property**, lalu tambahkan:
   - `SPREADSHEET_ID` → ID spreadsheet `Konfirmasi Pembayaran (Responses)`
   - `RECEIPT_FOLDER_ID` → ID folder Google Drive penyimpanan bukti transfer
   - `GEMINI_API_KEY` → API key dari [Google AI Studio](https://aistudio.google.com/apikey)
   - `DOWNLOAD_SECRET` → **harus sama persis** dengan `DOWNLOAD_SECRET` di Cloudflare Worker
   - `WORKER_BASE_URL` → URL Cloudflare Worker dari Langkah 2 (tanpa slash di akhir)
   - `ADMIN_EMAIL` → email kamu untuk notifikasi cek manual (mis. `ashrovy@gmail.com`)
5. Klik **Deploy → New deployment**:
   - Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Salin **Web app URL** (`https://script.google.com/macros/s/.../exec`).

---

## Langkah 4 — Aktifkan di Website

1. Buka `src/data/site.json`, lalu isi `paymentVerification.endpoint` dengan Web app URL dari Langkah 3:
   ```json
   "paymentVerification": {
     "endpoint": "https://script.google.com/macros/s/.../exec"
   }
   ```
2. Jalankan `npm run build` untuk memastikan tidak ada error, lalu push ke `master`.

---

## Cara Approve Manual (Kalau Ada Struk Buram)

Jika AI tidak yakin membaca sebuah struk, status di spreadsheet otomatis jadi `MANUAL_REVIEW` dan kamu mendapat email notifikasi.
1. Cek bukti transfer lewat link Drive di baris tersebut dan cocokkan dengan mutasi BRI.
2. Jika valid, klik sel di baris pembeli tersebut, lalu klik menu **Ashrovy → Approve & Kirim Link (Baris Aktif)** di toolbar Google Sheets.
3. Status otomatis berubah ke `VERIFIED` dan link download 24 jam langsung terkirim ke email pembeli.
