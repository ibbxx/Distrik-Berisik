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

## Formulir dan operasional

Buka **Admin → Operasional** untuk memfilter aplikasi Alliance, Discovery Session, dan tawaran dukungan, membuka detail, serta menyimpan status peninjauan. Data kiriman berada di skema privat. Daftar hanya memuat referensi, jenis, waktu, dan status. Detail terbatas pada admin yang terdaftar.

Gunakan akun basis data pengirim dan peninjau yang dibuat oleh setup awal. Untuk proyek yang sudah memiliki skema, terapkan migrasi `extend_intake_for_support` sebelum mengaktifkan formulir.

| Variabel | Penggunaan |
| --- | --- |
| `DATABASE_URL` | Koneksi server untuk akun pengirim Alliance. |
| `ALLIANCE_REVIEW_DATABASE_URL` | Koneksi server untuk akun peninjau. |
| `PUBLIC_INTAKE_ENABLED` | Setel `true` setelah konfigurasi, uji kirim, dan penanggung jawab peninjauan tersedia. |

Tautan pendaftaran atau permintaan sesi dari Pengaturan tetap diprioritaskan. Formulir internal tampil bila penerimaan aktif. Jika kanal tersebut belum tersedia, tombol mengarah ke kontak resmi. Staging menggunakan basis data dan akun peninjau terpisah. Lihat panduan CA dan koneksi di [Roadmap](./docs/ROADMAP.md).

Di **Koleksi**, atur naskah Newstrict atau publikasi riset menjadi **Draf**, **Dalam peninjauan**, atau **Siap terbit**. Tinjau dan terbitkan konten siap dari **Penerbitan**. Jika pembaruan masih ditinjau, versi sebelumnya tetap tersedia. Gambar diunggah melalui ikon pada lokasi, naskah, atau profil yang bersangkutan.
