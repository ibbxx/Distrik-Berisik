# Roadmap Distrik Berisik

Gunakan urutan ini untuk membawa web dari preview lokal ke layanan yang bisa dijalankan oleh tim. Struktur fase mengikuti [Website Blueprint](./reference/Distrik_Berisik_Website_Blueprint.pdf), terutama halaman 6, 9, dan 17–18.

## Sudah tersedia

- Situs mobile-first dengan About, Alliance, Programs, Tools, Research, Insights, dan Support Us.
- Tema Editorial Brutalism Meets Youth Culture pada bagian Home setelah hero Elias, halaman interior, dan footer.
- Lima alat interaktif mencakup Find Your Path, Creator DNA, Quality Check, Information Diet, dan [Simulasi Editorial](http://127.0.0.1:4180/tools/editorial-simulation). Simulasi memuat satu skenario fiktif, tiga pilihan dengan umpan balik berbeda, dan tautan ke Quality Check.
- Draf aplikasi Alliance dan permintaan sesi yang dapat diunduh. Alur dari hasil Find Your Path mengisi pilihan profil pada formulir sesi.
- Mode penerimaan lokal mencatat persetujuan, menyimpan kiriman, memberi nomor referensi, dan menyediakan antrean yang dapat ditinjau dari terminal. Formulir publik biasa tetap menampilkan opsi draf sampai kanal resmi tersedia.
- Panel `/admin` mengelola teks, koleksi editorial, metadata, foto, draf, dan versi terbit. Server Node membaca versi aktif dari Supabase pada setiap kunjungan.

## Panel admin dan penerbitan

1. Buka [migrasi master](../supabase/migrations/20261203185116_master_setup.sql) dan jalankan seluruh file satu kali di **SQL Editor** pada proyek Supabase yang baru. Skrip menyiapkan CMS, Alliance, dan tiga login Postgres, lalu menampilkan kata sandi untuk masing-masing variabel server. Jika ingin langsung mendaftarkan admin, ganti `null::text` pada baris terakhir dengan email akun dari **Authentication → Users** dalam tanda kutip tunggal.
2. Gunakan `.env` di root proyek untuk konfigurasi lokal. Isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_PUBLISHABLE_KEY` sebelum build. Untuk mengaktifkan CMS, isi `SUPABASE_CMS_SECRET_KEY` dan aktifkan `CMS_DATABASE_URL` dengan URL login CMS. Pada staging, atur `PUBLIC_ORIGIN` ke domain staging dan biarkan `PUBLIC_INDEXING=false`.
3. Daftarkan UUID akun dari **Authentication → Users** ke `cms_private.admin_members` apabila email admin tidak dimasukkan saat setup. Masuk menggunakan email dan kata sandi akun yang terdaftar. Atur `enabled = false` untuk mencabut izin panel. [Login kata sandi](https://supabase.com/docs/reference/javascript/auth-signinwithpassword) · [Login OTP](https://supabase.com/docs/guides/auth/auth-email-passwordless)

Untuk ketiga URL Postgres Supabase, gunakan `?sslmode=verify-full&sslrootcert=server/certs/supabase-prod-ca-2021.crt`. Jalankan aplikasi dari root proyek agar path sertifikat terbaca. CA publik ini juga tersedia di **Database Settings → SSL Configuration**. [Panduan TLS Supabase](https://supabase.com/docs/guides/platform/ssl-enforcement#a-note-about-postgres-ssl-modes)

Gunakan query berikut untuk menambah akun admin.

```sql
insert into cms_private.admin_members (user_id) values ('UUID_ADMIN_DARI_SUPABASE_AUTH');
```

```sh
npm run build
npm start
```

Buka `http://127.0.0.1:4182/admin`, masuk menggunakan akun admin, lalu simpan draf sebelum membuka pratinjau. Draf pertama mengambil konten awal situs. Tombol Terbit menerbitkan seluruh perubahan yang tercantum di halaman tinjauan. Jadwal memakai WIB dan diproses oleh pekerjaan `distrik-editorial-publish` di Supabase Cron. Periksa riwayat eksekusi pekerjaan tersebut sebelum peluncuran. [Supabase Cron](https://supabase.com/docs/guides/cron)

Siapkan server Node 22 dan HTTPS untuk staging serta produksi. Atur `PUBLIC_ORIGIN` ke origin eksternal yang dipakai browser. Nyalakan pengindeksan dengan `PUBLIC_INDEXING=true` setelah penerimaan. Situs dapat menampilkan konten awal ketika CMS belum dikonfigurasi. Panel menampilkan status koneksinya pada halaman login.

## Penempatan foto editorial

| Halaman | Lokasi | Rasio |
| --- | --- | --- |
| Home | Di bagian cerita setelah pilihan Creator, Journalist, dan Media | 3:2 |
| About | Di samping narasi perjalanan Distrik Berisik pada desktop | 3:2 |
| Alliance | Setelah tiga segmen dan sebelum daftar manfaat | 3:2 |
| Programs | Setelah daftar program dan tautan Fellowship | 16:9 |
| Beyond Attention | Setelah tiga fokus riset | 16:9 |
| Insights | Sebelum daftar rubrik | 16:9 |
| Detail profil kreator | Di bagian Tentang profil | 4:5 |

Simpan foto yang telah disetujui di `public/photos/` lalu isi `editorialPhotos` di [src/content/editorial.ts](../src/content/editorial.ts) dengan URL lokal seperti `/photos/nama-foto.webp`, deskripsi `alt`, dan dimensi asli. Tambahkan `caption`, `credit`, dan `creditUrl` bila tersedia. Untuk potret, isi `photo` pada profil terkait di [src/content/site.ts](../src/content/site.ts). Placeholder muncul ketika slot belum diisi atau berkas gagal dimuat.

## Uji penerimaan dan Kotak Masuk

Gunakan proyek pengujian dengan skema CMS, migrasi dukungan dan kontak, serta akun pengirim dan peninjau. Isi `DATABASE_URL` dan `ALLIANCE_REVIEW_DATABASE_URL` untuk proyek itu, aktifkan `PUBLIC_INTAKE_ENABLED=true`, lalu jalankan `npm run dev`.

Kirim data contoh dari Alliance, Discovery Sessions, dukungan, LEGACY, dan Kontak. Cocokkan nomor referensi pada konfirmasi dengan entri di **Admin → Kotak Masuk**. Ulangi pengiriman yang sama dan pastikan hanya ada satu entri. Ubah statusnya dari Baru ke Diproses dan Selesai.

Uji endpoint arsip lokal dengan `node --test tests/alliance-intake.test.mjs`. Formulir publik mengirim ketika endpoint terhubung ke Kotak Masuk admin.

## P0 Peluncuran

| Urutan | Pekerjaan | Syarat selesai |
| --- | --- | --- |
| 1 | Aktifkan pengiriman aplikasi Alliance | Kanal resmi dan tim peninjau ditetapkan. Pelamar melihat tujuan penggunaan data dan memberi persetujuan. Konfirmasi muncul setelah aplikasi tercatat. Tim dapat meninjau dan menindaklanjuti aplikasi. |
| 2 | Aktifkan permintaan sesi | Jawaban Find Your Path dapat ditinjau pelamar sebelum dikirim. Tim menerima permintaan dan dapat menetapkan status peninjauan. Jadwal diberikan sesuai ketersediaan tim. |
| 3 | Lengkapi kanal kontak dan dukungan | Tetapkan penerima untuk pertanyaan umum, funding, partnership, dan resources. Tampilkan kanal yang telah disetujui. Buka donasi setelah mekanisme legal, rekening, refund, dan pelaporan tersedia. |
| 4 | Siapkan penerbitan konten | Tetapkan CMS dan penanggung jawab editorial. Siapkan alur draf, review, penjadwalan, terbit, dan koreksi untuk Insights, Research, serta program. Publikasikan tanggal, mitra, data dampak, dan temuan riset setelah materi sumber diverifikasi. |
| 5 | Siapkan data dan pengukuran | Tetapkan akses tim, masa simpan, penghapusan atau ekspor atas permintaan, serta kanal privasi. Cegah spam dan kiriman ganda. Ukur progres alat, klik rekomendasi, dan pengiriman berhasil tanpa memasukkan isi formulir ke analitik. |
| 6 | Uji dan luncurkan | Uji penerimaan hingga peninjauan dengan data uji. Uji input salah, gagal kirim, retry, navigasi keyboard, perangkat fisik, dan koneksi lambat. Validasi URL, 404, metadata, serta kontak dan kebijakan publik pada hosting yang dipilih. |

Pengiriman aplikasi dan permintaan sesi memerlukan tujuan resmi dan penanggung jawab peninjauan. Informasi jadwal, waktu tanggapan, dan definisi M-Score mengikuti konfirmasi tim.

### Rencana database Alliance dengan Supabase

1. Terapkan migrasi Postgres yang sudah disiapkan pada proyek staging. Tabel privat menyimpan aplikasi dan permintaan sesi beserta referensi, status, dan versi persetujuan. ID percobaan yang unik menjaga agar pengiriman ulang dengan isi yang sama mendapatkan referensi yang sama.
2. Hubungkan `/api/alliance-intake` ke Postgres melalui runtime server di hosting yang dipilih. Pakai kembali validasi formulir dan format tanda terima yang sudah ada. Simpan kredensial di server, gunakan hak minimum, dan batasi pengiriman untuk mengurangi spam. Tabel privat berada di luar skema yang diekspos melalui Data API. [Koneksi Postgres](https://supabase.com/docs/guides/database/connecting-to-postgres) · [Keamanan Data API](https://supabase.com/docs/guides/api/securing-your-api)
3. Siapkan akses peninjau terpisah dari endpoint publik. Peninjau yang berwenang dapat melihat detail, memperbarui status, dan menindaklanjuti kiriman. Konfirmasi teks persetujuan, masa simpan, dan penanggung jawab sebelum membuka penerimaan publik.
4. Uji satu aplikasi dan satu permintaan sesi dengan data contoh di staging. Periksa praisi Find Your Path, penolakan isian salah, dua kiriman bersamaan, pemulihan setelah database gagal dihubungi, serta penolakan akses baca bagi pengguna publik. Gunakan hasil uji untuk menentukan kesiapan produksi.

## P1 Pengembangan

- Publikasikan Research Kit setelah templat, sumber, panduan wawancara, dan materi verifikasi siap.
- Buka Editorial Support ketika ada tim yang dapat meninjau kebutuhan dan tenggat. Lindungi informasi sumber pada kanal umum.
- Isi direktori Alliance dengan profil yang memberi persetujuan publikasi. Tambahkan peluang dan pencocokan mentor ketika data serta proses peninjauannya siap.
- Tambahkan rubrik dan artikel terbit, arsip publikasi, serta Berisik Brief ketika editor dan kanal penerbitan tersedia.

## P2 Ekosistem

- Rancang Passport, Journalism Atlas, dashboard anggota, Beyond Views, pelacakan perkembangan, dan kolaborasi.
- Tambahkan akun dan peran ketika ada kebutuhan untuk menyimpan progres, mengelola profil, atau membatasi akses. Tetapkan pemilik proses dan kapasitas pemeliharaan sebelum peluncuran.
