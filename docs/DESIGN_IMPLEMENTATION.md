# Distrik Berisik — implementasi dan perapian referensi

## Acuan aktif

- **Isi, font, karakter situs:** `reference/distrik-berisik-website-councils-100-voices.html`.
- **Khusus Newstrict:** `reference/image copy.png` dan `reference/image copy 2.png`, untuk indeks mobile dan desktop.
- Logo header tetap berupa tulisan/simbol terracotta tanpa bidang kotak, sesuai permintaan pengguna.
- Arahan ini menggantikan pilihan font Plus Jakarta Sans/Literata dan desain publikasi umum pada iterasi sebelumnya.

## Audit arsitektur

| Area | Implementasi yang dipertahankan |
| --- | --- |
| Framework/build | React 19, TypeScript, Vite 7, Tailwind dan CSS yang sudah ada |
| Routing | Pathname di `site.tsx`, URL publik, alias dan metadata server |
| Konten | Snapshot CMS, copy overrides, collections, rubrik, penulis, gambar dan focal point |
| Backend | Node HTTP/Vercel, PostgreSQL CMS/intake, Supabase Auth/Storage; tidak diganti |
| Fitur | Admin/penerbitan/media, search/filter/pagination, program/Elias books, tools, formulir Alliance, tabs/dialog councils |
| Asset | Gambar dan logo resmi project; tanpa menyalin foto, logo, artikel atau iklan Mojok |

## Rencana dan implementasi

1. Samakan font dengan HTML: **Arial untuk teks/UI** dan **Georgia untuk judul editorial**. Khusus daftar Newstrict, judul dan metadata memakai Arial mengikuti screenshot.
2. Kembalikan palet dan bidang warna referensi: krem, terracotta, kuning tools, serta bidang gelap pada LEGACY/100 Voices. Header krem dan wordmark terracotta dipertahankan.
3. Rapikan layout, spacing, skala headline, pembungkusan teks, grid, navigasi/tab, program, tools, serta footer. Semua bagian isi tetap tersedia tanpa dipindah menjadi accordion.
4. Newstrict: satu lead besar dengan judul overlay, diikuti baris thumbnail + kategori/metadata/judul. Lebar baca dibatasi di desktop dan thumbnail tetap berdampingan dengan judul di mobile.
5. Pertahankan data dan fitur existing, lalu periksa build, tes otomatis dan browser pada lima viewport.

## Perubahan terbaru

| File | Perubahan |
| --- | --- |
| `src/styles/public-home.css` | Font publik Arial/Georgia, palet krem–terracotta, token font untuk komponen bersama |
| `src/styles/index.css`, `package.json`, `package-lock.json` | Hapus impor dan dua paket font percobaan yang tidak lagi dipakai; font admin lama tetap tersedia |
| `src/styles/reference-home.css` | Karakter section kembali mengikuti referensi HTML; skala judul, wrap, gutter, program, footer dan 100 Voices dirapikan |
| `src/styles/home-people.css` | Arial/Georgia seperti sumber, ukuran heading lebih aman, grid dan kontrol mobile tetap dapat digunakan |
| `src/demo.tsx` | Saat gambar hero CMS belum tersedia, tampilkan slogan dari referensi sebagai panel tipografi; jangan menyisakan kolom kosong atau menampilkan foto rekaan |
| `src/styles/newstrict.css` | Lead/list sesuai screenshot, judul sans-serif, satu kolom editorial, thumbnail proporsional, spacing dan metadata mobile |
| `src/components/newstrict-page.tsx` | Sampul konsep bernomor dari HTML saat belum ada gambar; empat contoh tetap berlabel konsep, filter/dialog dan artikel CMS tetap dipakai |

Tidak mengganti stack, schema, kontrak API, autentikasi, atau implementasi tools. Perubahan media/admin/backend lain yang sudah ada di workspace dipertahankan.

## Hasil verifikasi terbaru

- `npm run build`: **lulus**, termasuk pemeriksaan TypeScript. Vite masih memberi peringatan ukuran bundle utama di atas 500 KB; optimasi bundling tidak termasuk perapian ini.
- `node --test tests/*.test.mjs`: **20/20 lulus**.
- Browser: Home dan Newstrict diperiksa pada **320, 390, 768, 1024 dan 1440 px**.
- Computed styles: headline hero **Georgia**, isi hero **Arial**; heading/judul Newstrict **Arial**.
- Assert batas elemen utama (headline, Newstrict wordmark, LEGACY, 100 Voices, people graph dan feed) berada di dalam viewport yang diuji. Ini bukan klaim pengukuran seluruh scrollWidth DOM.
- Menu mobile, penutupan dengan Escape, filter contoh Newstrict, dialog pratinjau dan penutupannya: **lulus**.
- Screenshot Home desktop/mobile, Newstrict, tools dan Our People ditinjau; pemeriksaan akhir Newstrict di 390/1440 px dilakukan setelah perbaikan font dan sampul konsep.
- Artefak: `/private/tmp/distrik-reference-polish/`; log build/tes: `/private/tmp/distrik-reference-polish-build.log` dan `/private/tmp/distrik-reference-polish-tests.log`.

## Batas hasil

- Foto dan artikel nyata tetap berasal dari CMS. Empat tulisan referensi masih konsep; tanggal/penulis tidak dikarang. Sampul bernomor bukan foto artikel.
- Tanggal dan penulis tampil ketika artikel CMS menyediakan datanya. Search dan pagination memakai implementasi yang sudah ada.
- Tidak mengembalikan foto ilustratif acak yang telah dihapus dalam pekerjaan media lainnya.
- Tidak menguji login, unggah, submit formulir atau publish ke layanan produksi dalam pekerjaan visual ini.
- Tidak melakukan audit WCAG lengkap atau pengujian setiap tombol di setiap halaman.
