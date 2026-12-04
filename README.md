# Distrik Berisik

Situs publik dan panel editorial Distrik Berisik.

| Direktori | Isi |
| --- | --- |
| `src/` | Kode web, komponen, konten awal, gaya, dan aset |
| `server/` | Server Node, CMS, dan penerimaan Alliance |
| `supabase/` | Migrasi database |
| `tests/` | Tes otomatis |
| `docs/` | Roadmap dan dokumen referensi |

Jalankan `npm run dev` untuk mengembangkan situs dan buka [panel admin lokal](http://localhost:5173/admin) setelah konfigurasi CMS di `.env` terisi. Untuk menguji hasil build di server Node, jalankan `npm run build` lalu `npm start`. Jalankan `node --test tests/*.test.mjs` untuk tes otomatis.

[Roadmap dan setup Supabase](./docs/ROADMAP.md) · [Prototype](./docs/reference/Distrik_Berisik.html) · [Website Blueprint](./docs/reference/Distrik_Berisik_Website_Blueprint.pdf)

## Staging di Vercel

Impor repo ini ke Vercel dengan direktori yang berisi `package.json` sebagai root. Gunakan Vercel Preview dari cabang nonproduksi. Konfigurasi build, aset statis, dan Function Node.js sudah ada di [vercel.json](./vercel.json).

Isi variabel berikut di **Settings → Environment Variables** untuk lingkungan **Preview**.

| Variabel | Nilai |
| --- | --- |
| `VITE_SUPABASE_URL` | URL proyek Supabase staging tanpa `/rest/v1` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Publishable key proyek staging |
| `CMS_DATABASE_URL` | Transaction Pooler port `6543` untuk role CMS dengan `sslmode=verify-full`. Build Vercel sudah menyertakan CA Supabase. |
| `SUPABASE_CMS_SECRET_KEY` | Secret key proyek staging. Simpan sebagai variabel server. |
| `PUBLIC_INDEXING` | `false` |
| `PUBLIC_ORIGIN` | Opsional untuk domain staging khusus, misalnya `https://staging.example.com`. Untuk URL bawaan, aktifkan System Environment Variables Vercel. |

Panel di Preview membaca dan mengubah data pada proyek Supabase yang ditunjuk oleh variabel tersebut. Buka `/admin` di URL Preview untuk menguji login, penyimpanan draf, unggah foto, dan pratinjau. Ukuran unggahan foto di Vercel dibatasi aplikasi hingga 4 MB. [Batas Vercel Functions](https://vercel.com/docs/functions/limitations#request-body-size)
