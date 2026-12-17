# DISTRIK BERISIK — Design & Implementation Specification

> **Tujuan dokumen**: menjadi panduan desain dan implementasi untuk Codex/AI coding agent saat mengembangkan website Distrik Berisik berdasarkan referensi visual yang diberikan. Dokumen ini sengaja dibuat **project-aware**: agent wajib memeriksa kondisi repository yang sebenarnya sebelum mengubah kode, dan harus menyesuaikan spesifikasi ini dengan arsitektur, framework, komponen, data, serta fitur yang sudah ada.
>
> **Prinsip utama**: pertahankan yang sudah bekerja; tingkatkan tampilan dan pengalaman secara bertahap. Jangan melakukan rewrite, migrasi teknologi, atau mengganti backend hanya demi mengejar mockup.

---

## 0. Instruksi wajib untuk Codex

Sebelum melakukan perubahan, lakukan audit repository dan ikuti aturan berikut.

### 0.1 Audit project terlebih dahulu

Periksa dan pahami sekurang-kurangnya:

1. `README`, `package.json` atau file manifest yang setara, lockfile, konfigurasi build, dan perintah menjalankan project.
2. Struktur folder aplikasi, entry point, routing, layout, halaman, komponen bersama, asset, stylesheet, serta konfigurasi tema.
3. Framework dan versi yang benar-benar digunakan. Jangan mengasumsikan React, Next.js, Vite, Vue, Svelte, atau framework lain sebelum memeriksa repository.
4. Sumber data artikel, kategori, penulis, gambar, dan navigasi: API, CMS, database, file lokal, atau data statis yang sudah tersedia.
5. Sistem autentikasi, admin/editor, newsletter, pencarian, analytics, dan integrasi lain yang sudah ada.
6. Pola penamaan, struktur komponen, state management, validasi, error handling, dan standar coding project.
7. Kondisi halaman saat ini melalui aplikasi yang dijalankan, screenshot, atau test yang tersedia. Catat fitur yang sudah berfungsi sebelum mengubahnya.

### 0.2 Buat keputusan berbasis kondisi repository

Setelah audit, buat pemetaan singkat:

| Area | Kondisi aktual project | Tindakan |
|---|---|---|
| Framework/build | Isi berdasarkan hasil audit | Pertahankan |
| Routing | Daftar route yang sudah ada | Gunakan route eksisting; tambahkan hanya bila memang perlu |
| Data artikel | API/CMS/database/local/static | Gunakan sumber data eksisting |
| Styling | CSS/Tailwind/CSS modules/UI library/dll. | Ikuti konvensi yang ada |
| Asset | Lokasi dan cara pemanggilan asset | Reuse asset yang relevan |
| Fitur aktif | Search/newsletter/admin/auth/dll. | Jangan merusak atau menghapus |

Bila suatu kemampuan belum tersedia, jangan langsung membangun backend baru. Selesaikan UI sesuai pola project dan tandai integrasi yang memang membutuhkan konfigurasi atau layanan eksternal.

### 0.3 Batasan perubahan

- Jangan mengganti framework, bundler, router, database, CMS, atau state management yang sudah dipakai.
- Jangan mengganti atau menghapus fitur yang tidak terkait dengan pekerjaan desain.
- Jangan menambahkan dependency besar jika kebutuhan dapat dipenuhi dengan komponen atau utility yang sudah ada.
- Jangan membuat ulang komponen yang sudah tersedia tanpa alasan teknis yang jelas.
- Jangan mengubah kontrak API, schema database, authentication flow, atau struktur konten tanpa kebutuhan nyata dan penjelasan.
- Jangan hardcode artikel contoh jika project sudah memiliki data artikel nyata.
- Jangan menampilkan tombol atau form yang terlihat aktif tetapi tidak memiliki perilaku. Jika backend belum tersedia, buat state UI yang jujur dan dokumentasikan integrasi yang belum ada.
- Jangan menggunakan gambar acak yang tidak relevan. Prioritaskan asset project; bila belum tersedia, buat placeholder visual yang rapi dan konsisten.
- Jangan menyalin mockup secara kaku pada semua ukuran layar. Pertahankan hierarki dan karakternya, lalu adaptasikan ke konten dan viewport.

### 0.4 Urutan kerja

1. Audit repository dan jalankan project.
2. Catat route, fitur, komponen, serta sumber data yang sudah ada.
3. Buat rencana implementasi singkat berdasarkan temuan aktual.
4. Implementasikan design tokens dan komponen dasar.
5. Implementasikan atau sesuaikan homepage.
6. Terapkan sistem visual yang sama ke halaman artikel, kategori, dan halaman lain yang benar-benar ada di project.
7. Uji desktop, tablet, mobile, navigasi, state kosong, error, dan data aktual.
8. Jalankan lint, type-check, test, dan build yang tersedia.
9. Laporkan perubahan, hasil test, serta pekerjaan yang masih membutuhkan konfigurasi.

---

## 1. Brand direction

### 1.1 Brand definition

- **Nama**: Distrik Berisik
- **Jenis publikasi**: Independent media / digital publication
- **Karakter**: editorial, minimalis, eksperimental, independen, kritis, dan terbuka pada beragam perspektif.

Distrik Berisik bukan portal berita generik. Website harus terasa seperti publikasi digital independen yang mengangkat ide, orang, budaya, masyarakat, sains, bisnis, teknologi, dan fenomena keseharian melalui tulisan serta perspektif yang beragam.

### 1.2 Pesan utama

**Brand line yang direkomendasikan**:

> Ruang untuk ide yang berisik.

**Kicker / descriptor**:

> MEDIA IDE, ORANG, DAN FENOMENA

**Deskripsi singkat**:

> Media digital yang mengeksplorasi budaya, masyarakat, sains, bisnis, dan keseharian dengan perspektif yang lebih berani.

Teks di atas dapat dipakai sebagai default copy homepage. Bila project telah mempunyai copy resmi, prioritaskan copy resmi dan pertahankan gaya editorialnya.

### 1.3 Prinsip visual

1. **Editorial first** — judul, tulisan, penulis, kategori, tanggal, dan fotografi menjadi fokus utama.
2. **Minimal but expressive** — layout bersih dan terstruktur, dengan satu atau dua elemen eksperimental pada area yang tepat.
3. **Typography-led** — headline memiliki skala dan hierarki yang jelas.
4. **Warm, not corporate** — warna ivory dan terracotta membuat publikasi terasa hangat dan khas.
5. **Image as storytelling** — foto bukan dekorasi; pilih visual yang memiliki konteks terhadap artikel.
6. **Controlled asymmetry** — komposisi boleh tidak simetris, tetapi grid, alignment, dan ritme baca tetap terjaga.

### 1.4 Hindari

- Tampilan seperti dashboard SaaS atau template portal berita generik.
- Terlalu banyak card dengan rounded corner besar dan shadow tebal.
- Gradient dekoratif yang tidak ada dalam identitas visual.
- Warna aksen yang terlalu banyak.
- Semua judul, label, dan elemen memakai ukuran atau bobot yang sama.
- Animasi berlebihan yang mengganggu membaca.
- Grid yang terlalu padat, khususnya pada mobile.

---

## 2. Design tokens

Gunakan CSS variables, theme tokens, Tailwind theme, atau mekanisme token yang sudah dipakai project. Jangan membuat sistem styling kedua jika project sudah mempunyai design system.

### 2.1 Color palette

Nilai berikut diambil dari label palet pada referensi visual.

| Token | Hex | Fungsi |
|---|---|---|
| `--db-terracotta` | `#7A2E0E` | Warna utama brand, logo, CTA, link aktif |
| `--db-ivory` | `#F8F5EE` | Latar utama halaman |
| `--db-charcoal` | `#1A1A1A` | Teks utama, headline, ikon |
| `--db-stone` | `#D6CECC` | Border halus, divider, latar pendukung |
| `--db-burnt-orange` | `#E5722A` | Aksen grafis, highlight, elemen kolase |

**Penggunaan yang disarankan**:

- Ivory menjadi background dominan.
- Charcoal digunakan untuk isi dan navigasi agar kontras tetap kuat.
- Terracotta dipakai secara terukur untuk wordmark, CTA utama, kategori aktif, dan aksen.
- Burnt orange terutama untuk grafis editorial, bukan untuk semua tombol.
- Stone dipakai untuk garis pemisah dan elemen sekunder.

Jangan menerapkan persentase warna secara kaku. Pastikan keseluruhan halaman tetap didominasi ivory, charcoal, dan fotografi.

### 2.2 Typography

Referensi menyebut dua keluarga font utama:

| Font | Fungsi |
|---|---|
| **Plus Jakarta Sans** | Headline, navigasi, tombol, label UI, dan judul kartu |
| **Literata** | Isi artikel, kutipan editorial, dan paragraf pendukung tertentu |

Ketentuan:

- Gunakan font yang sudah tersedia secara lokal atau telah dikonfigurasi dalam project.
- Jika belum tersedia, tambahkan hanya melalui mekanisme asset/font yang konsisten dengan project dan perhatikan lisensi serta performa.
- Hindari memuat banyak weight yang tidak dipakai.
- Headline utama dapat memakai Plus Jakarta Sans dengan weight 600–700.
- Navigation, label, dan metadata memakai Plus Jakarta Sans dengan weight 400–600.
- Body artikel memakai Literata dengan ukuran dan line-height yang nyaman dibaca.
- Jangan menggunakan Literata untuk seluruh kontrol UI.

### 2.3 Ukuran dan ritme

Gunakan skala yang responsif, bukan angka desktop yang dipaksakan pada semua layar.

| Elemen | Desktop (acuan) | Mobile (acuan) |
|---|---:|---:|
| Hero headline | `clamp(2.8rem, 5vw, 4.5rem)` | `clamp(2.2rem, 10vw, 3.2rem)` |
| Page title | `clamp(2.4rem, 4vw, 3.8rem)` | `clamp(2rem, 8vw, 2.8rem)` |
| Section title | `1.6–2rem` | `1.35–1.6rem` |
| Card title | `1.05–1.35rem` | `1.05–1.2rem` |
| Article body | `1.1–1.2rem` | `1.05–1.15rem` |
| Metadata | `0.68–0.78rem` | `0.68–0.75rem` |

Angka tersebut merupakan titik awal. Sesuaikan dengan font rendering, panjang teks aktual, dan ukuran container.

### 2.4 Layout tokens

- Max content width desktop: sekitar `1280–1360px`, mengikuti lebar layout project.
- Desktop horizontal gutter: `32–48px`.
- Tablet gutter: `24–32px`.
- Mobile gutter: `18–22px`.
- Spacing system: gunakan kelipatan konsisten, misalnya `4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 80px`.
- Border/divider: `1px solid` stone atau warna charcoal dengan opacity rendah.
- Radius: minimal; gunakan `0–6px` untuk elemen UI kecuali bentuk grafis memang membutuhkan lingkaran.
- Shadow: sangat ringan dan hanya bila diperlukan untuk pemisahan layer. Hindari shadow berat.

---

## 3. Logo system

Logo asli Distrik Berisik menggunakan wordmark lowercase dua baris dan tanda `>` sebagai ciri visual.

### 3.1 Variasi logo yang dibutuhkan

1. **Primary / stacked** — bentuk dua baris seperti logo asli. Gunakan di halaman brand, cover, dan materi identitas.
2. **Horizontal** — wordmark satu baris untuk header desktop bila bentuk stacked terlalu tinggi.
3. **Icon / favicon** — simbol ringkas yang diturunkan dari inisial atau tanda `>`. Pastikan masih terbaca pada ukuran kecil.
4. **Inverse** — versi terang untuk background terracotta atau charcoal.

### 3.2 Aturan implementasi

- Jika file logo asli tersedia di repository, gunakan file tersebut dan jangan menggambar ulang dengan teks HTML biasa.
- Prioritaskan SVG untuk logo; jika yang ada hanya raster, gunakan file raster dengan resolusi cukup sampai aset SVG resmi dibuat.
- Jangan menebak font logo dari font body. Wordmark adalah aset brand tersendiri.
- Jangan mengubah proporsi, jarak, atau bentuk simbol secara sembarangan.
- Jangan menggunakan seluruh logo stacked pada navbar yang sempit; gunakan versi horizontal atau icon sesuai aset yang tersedia.
- Jangan menggunakan teks `DB>` sebagai pengganti final kecuali memang aset icon resmi yang disetujui.

---

## 4. Site architecture dan navigasi

Gunakan route yang sudah ada sebagai sumber kebenaran. Tabel di bawah adalah **struktur informasi yang diharapkan**, bukan perintah untuk mengganti semua route yang sudah ada.

| Halaman/area | Kegunaan |
|---|---|
| Beranda | Ringkasan publikasi, highlight, pilihan redaksi, artikel terbaru |
| Artikel | Indeks seluruh artikel dan filter kategori |
| Detail artikel | Halaman membaca satu tulisan |
| Kolom | Opini atau kontribusi penulis |
| Wawancara | Artikel/seri wawancara |
| Esai | Tulisan panjang dan perspektif mendalam |
| Tentang | Misi, profil, nilai, dan tim publikasi |
| Berlangganan | Newsletter atau kanal berlangganan yang benar-benar tersedia |
| Pencarian | Hasil pencarian tulisan bila fitur search tersedia |

### 4.1 Header desktop

Komposisi mengacu pada referensi:

- Kiri: logo horizontal atau logo kecil.
- Tengah/kanan: navigasi `Beranda`, `Artikel`, `Kolom`, `Wawancara`, `Esai`, `Tentang`.
- Ujung kanan: tombol/icon search dan CTA `Berlangganan`.
- Header memiliki latar ivory, tinggi yang ringkas, dan divider halus di bawahnya.
- Jaga alignment vertikal dan jarak antarmenu.
- Tunjukkan halaman aktif menggunakan perubahan warna, underline tipis, atau indikator yang konsisten; jangan memakai dekorasi besar.

### 4.2 Header mobile

- Tampilkan logo horizontal atau versi ringkas di kiri.
- Tampilkan tombol menu di kanan.
- Navigasi utama ditampilkan dalam drawer, panel, atau menu overlay sesuai pola project.
- Search dan Berlangganan tetap dapat ditemukan, baik di header maupun di menu.
- Menu harus dapat dibuka dan ditutup dengan keyboard serta layar sentuh.
- Hindari menu desktop yang dipaksa mengecil hingga tidak terbaca.

### 4.3 Footer

Footer minimal berisi:

- Logo.
- Deskripsi singkat brand.
- Link navigasi penting.
- Link kontak atau sosial yang memang tersedia.
- Informasi hak cipta.

Jangan menampilkan link sosial atau alamat email fiktif. Reuse data konfigurasi yang sudah ada.

---

## 5. Homepage — spesifikasi layout

Homepage merupakan halaman utama yang paling dekat dengan mockup. Pertahankan urutan informasi dan hierarki visual berikut, tetapi sesuaikan dengan jumlah dan bentuk data project.

### 5.1 Urutan section

1. Header.
2. Hero editorial.
3. Pilihan Redaksi.
4. Artikel terbaru / feed publikasi.
5. Eksplorasi kategori.
6. Newsletter / berlangganan.
7. Footer.

Jika project sudah memiliki section lain yang penting, jangan menghapusnya. Integrasikan ke urutan yang paling masuk akal dan tetap menjaga fokus editorial.

### 5.2 Hero editorial

**Komposisi desktop**: dua area utama dengan proporsi kira-kira 45:55.

**Kolom kiri**:

- Kicker kecil uppercase: `MEDIA IDE, ORANG, DAN FENOMENA`.
- Headline utama: `Ruang untuk ide yang berisik.`
- Deskripsi singkat brand.
- CTA terracotta: `Baca Artikel Terbaru` dengan ikon panah.

**Kolom kanan**:

- Kolase visual editorial yang menggunakan satu foto arsitektur/ruang kota sebagai elemen utama.
- Foto hitam-putih atau desaturated sebagai karakter visual.
- Satu lingkaran burnt orange sebagai shape dominan.
- Foto kedua yang overlap secara terkontrol.
- Pola titik kecil sebagai tekstur sekunder.
- Garis lengkung/outline dapat digunakan jika tersedia, tetapi bukan elemen wajib.

**Perilaku**:

- CTA harus mengarah ke feed artikel atau artikel unggulan sesuai route yang tersedia.
- Kolase tidak boleh menimpa headline atau membuat area interaksi tertutup.
- Pada mobile, ubah kolase menjadi komposisi bertumpuk di bawah headline; jangan mempertahankan overlap desktop secara literal.
- Bila foto hero tidak tersedia, tampilkan fallback visual berwarna/placeholder yang tetap memiliki komposisi seimbang.

### 5.3 Pilihan Redaksi

Desktop menggunakan header section:

- Judul `Pilihan Redaksi` di kiri.
- Divider horizontal memanjang.
- Link `Lihat Semua` di ujung kanan bila halaman indeks tersedia.

Layout konten desktop:

- Satu featured story berukuran besar di sisi kiri.
- Beberapa story sekunder pada sisi kanan dalam grid kecil.
- Featured story memuat foto, kategori, headline, excerpt pendek, tanggal, dan estimasi waktu baca jika tersedia.
- Story sekunder memuat foto thumbnail, kategori, headline, dan metadata ringkas bila ruang mencukupi.

Aturan data:

- Gunakan artikel yang ditandai editor/featured dari sumber data project.
- Jangan membuat label Pilihan Redaksi hanya dari urutan artikel kecuali memang itu aturan produk yang sudah ada.
- Jika tidak ada artikel unggulan, fallback ke artikel terbaru tanpa error.
- Batasi jumlah kartu yang ditampilkan sesuai desain; jangan membuat homepage terlalu panjang.

### 5.4 Feed artikel terbaru

- Gunakan grid editorial yang konsisten dengan Pilihan Redaksi.
- Beri ruang yang cukup untuk headline dan metadata.
- Gunakan gambar dengan aspect ratio yang konsisten dalam satu kelompok kartu.
- Jika jumlah artikel banyak, gunakan pagination atau load more sesuai pola data project. Jangan menampilkan semua artikel sekaligus.
- Jangan menggunakan slider/carousel otomatis sebagai pola utama untuk membaca artikel.

### 5.5 Kategori

Tampilkan kategori sebagai label atau filter ringan, bukan sekumpulan tombol besar.

Kategori pada referensi dan usulan awal:

- Masyarakat
- Budaya
- Bisnis
- Sains
- Teknologi
- Lingkungan

Gunakan kategori aktual dari data project bila sudah tersedia. Jangan mengubah slug atau taxonomy yang digunakan backend hanya untuk menyamakan tulisan label.

### 5.6 Newsletter / berlangganan

Referensi menunjukkan banner gelap dengan headline `Dapatkan tulisan pilihan kami.`, deskripsi singkat, input email, dan tombol panah.

Implementasi:

- Gunakan charcoal atau foto gelap sebagai background.
- Headline besar warna ivory.
- Deskripsi pendek dan form sederhana.
- Input harus memiliki label yang jelas, validasi email, loading state, success state, dan error state bila integrasi tersedia.
- Sambungkan ke layanan newsletter/API yang memang sudah digunakan project.
- Jika belum ada integrasi, jangan menampilkan pesan sukses palsu. Sediakan UI nonaktif yang jelas atau dokumentasikan sebagai integrasi pending.
- Jangan menyimpan alamat email ke local storage sebagai pengganti backend produksi.

---

## 6. Halaman artikel dan publikasi

### 6.1 Indeks artikel

Mengikuti mockup bawah-tengah:

- Header global.
- Page title `Artikel`.
- Filter kategori dalam bentuk chip/label sederhana.
- Grid artikel dengan foto editorial, kategori, headline, dan metadata.
- State untuk loading, error, dan kosong.
- Pagination atau load more berdasarkan mekanisme data yang tersedia.

Perilaku filter:

- Filter aktif terlihat jelas.
- Perubahan filter harus memperbarui daftar artikel dari sumber data yang benar.
- Filter dapat diakses dengan keyboard.
- Jika filter menggunakan query parameter, pertahankan URL yang dapat dibagikan dan navigasi browser back/forward.

### 6.2 Detail artikel

Mengikuti mockup bawah-kiri:

- Header global.
- Breadcrumb atau kategori.
- Kicker/kategori artikel.
- Headline besar.
- Dek/lead singkat jika konten menyediakannya.
- Penulis, tanggal publikasi, dan waktu baca bila tersedia.
- Featured image dengan caption/credit jika data tersedia.
- Isi artikel dengan kolom baca yang nyaman.
- Pull quote atau heading antarbagian hanya jika konten mendukungnya.
- Related stories di akhir artikel.

Aturan membaca:

- Lebar kolom teks desktop sekitar `640–760px` sebagai titik awal.
- Gunakan Literata untuk body artikel bila font tersedia.
- Line-height body sekitar `1.65–1.85` dan paragraf memiliki jarak yang cukup.
- Heading artikel memakai Plus Jakarta Sans.
- Gambar tidak boleh overflow dari container.
- Link dalam artikel harus mudah dibedakan dari teks biasa.
- Jangan memotong isi artikel dengan batas karakter yang tidak sesuai kebutuhan editorial.

### 6.3 Kolom, Wawancara, dan Esai

Jika ketiganya sudah merupakan route/jenis konten terpisah, gunakan template indeks yang sama dengan filter atau label sesuai jenisnya. Bila project menggunakan satu model artikel dengan tipe konten, reuse model tersebut.

Jangan membuat tiga halaman dengan kode duplikat jika perbedaan hanya pada judul, filter, dan deskripsi. Gunakan template bersama sesuai arsitektur project.

---

## 7. Komponen UI yang disarankan

Nama berikut bersifat konseptual. Ikuti pola penamaan yang telah ada di repository.

| Komponen konseptual | Tanggung jawab |
|---|---|
| `SiteHeader` | Logo, navigasi desktop/mobile, search, CTA subscribe |
| `MobileNavigation` | Menu mobile yang accessible |
| `SiteFooter` | Navigasi sekunder dan informasi publikasi |
| `EditorialHero` | Headline, deskripsi, CTA, kolase visual |
| `EditorialCollage` | Foto, circle accent, dotted pattern, decorative layers |
| `SectionHeading` | Judul section, divider, link lihat semua |
| `FeaturedArticle` | Kartu utama Pilihan Redaksi |
| `ArticleCard` | Kartu artikel standar |
| `ArticleGrid` | Layout daftar artikel responsif |
| `CategoryFilter` | Filter kategori |
| `ArticleMeta` | Penulis, tanggal, waktu baca |
| `NewsletterBanner` | CTA newsletter dan form |
| `EmptyState` | Tampilan ketika belum ada data |
| `LoadingState` | Tampilan loading |
| `ErrorState` | Tampilan error dan opsi retry bila relevan |

### 7.1 Prinsip komponen

- Komponen harus reusable tetapi tidak perlu dibuat abstrak secara berlebihan.
- Data artikel disuplai dari parent/page atau data layer yang sudah dipakai project.
- Hindari memanggil endpoint yang sama berulang kali di dalam banyak kartu.
- Komponen visual tidak boleh mengandung aturan backend yang tidak diperlukan.
- Gunakan satu sumber token warna, spacing, dan typography.
- Jangan mengubah semua komponen project hanya untuk memaksakan struktur nama di dokumen ini.

---

## 8. Responsive behavior

Breakpoints di bawah adalah acuan, bukan kewajiban bila project sudah memiliki breakpoint sendiri.

| Range | Perilaku yang diharapkan |
|---|---|
| `>= 1200px` | Header penuh; hero dua kolom; Pilihan Redaksi featured + beberapa kartu; grid editorial lebar |
| `768–1199px` | Header dapat diringkas; hero dua kolom dengan gap lebih kecil atau bertumpuk bila diperlukan; jumlah kolom kartu dikurangi |
| `480–767px` | Navigasi mobile; hero bertumpuk; kolase di bawah teks; grid 2 kolom bila konten dan lebar memungkinkan |
| `< 480px` | Satu kolom untuk konten utama; kartu mudah dibaca; CTA full-width bila dibutuhkan; spacing lebih ringkas |

### 8.1 Mobile priority

- Headline hero harus terlihat tanpa perlu scroll terlalu jauh.
- Kolase tidak boleh mendorong CTA terlalu jauh ke bawah.
- Featured article menjadi kartu utama yang mudah dibaca.
- Thumbnail artikel menggunakan rasio yang konsisten dan tidak terlalu kecil.
- Hindari teks metadata yang terlalu rapat.
- Filter kategori boleh horizontal-scroll jika benar-benar diperlukan, tetapi pastikan petunjuk overflow dan keyboard/touch interaction memadai.
- Form newsletter tidak boleh menyebabkan horizontal overflow.

### 8.2 Test viewport minimum

Uji setidaknya pada lebar:

- 1440px desktop.
- 1024px laptop/tablet landscape.
- 768px tablet.
- 390px mobile.
- 320px mobile kecil bila masih termasuk dukungan project.

Pastikan tidak ada horizontal scrolling yang tidak disengaja.

---

## 9. Imagery dan elemen grafis

### 9.1 Gaya fotografi

- Fotografi dokumenter/editorial.
- Hitam-putih, grayscale, atau saturasi rendah sebagai default visual.
- Foto harus relevan dengan tema tulisan.
- Hindari foto stok korporat yang terlalu generik.
- Gunakan crop yang disengaja; subjek penting tidak boleh terpotong secara acak.
- Tambahkan caption dan credit jika informasi tersebut tersedia.

### 9.2 Graphic language

Elemen grafis utama:

- Lingkaran burnt orange.
- Dotted grid.
- Tanda `>`.
- Layer foto yang overlap.
- Garis tipis dan divider editorial.

Gunakan elemen ini sebagai aksen pada hero, banner, dan beberapa transisi visual. Jangan mengulang semuanya di setiap kartu.

### 9.3 Asset behavior

- Gunakan image optimization/responsive image utility yang sudah tersedia di project.
- Tetapkan `width` dan `height` atau aspect ratio untuk mencegah layout shift.
- Gunakan lazy loading untuk gambar di luar viewport awal.
- Jangan lazy-load gambar hero utama bila hal itu menyebabkan LCP buruk.
- Sediakan alt text yang mendeskripsikan isi gambar secara relevan; gambar dekoratif menggunakan alt kosong jika sesuai.
- Jangan menaruh teks penting sebagai bagian dari file gambar.

---

## 10. Interaction dan states

### 10.1 Search

Jika fitur search sudah tersedia:

- Ikon membuka field atau panel pencarian.
- Field memiliki label aksesibel dan placeholder yang jelas.
- Enter menjalankan pencarian.
- Hasil menunjukkan state loading, hasil ditemukan, tidak ada hasil, dan error.
- Jangan menambahkan search backend baru jika endpoint yang ada dapat digunakan.

Jika belum tersedia, jangan membuat UI search yang tampak berfungsi tetapi tidak melakukan apa pun. Dokumentasikan sebagai fitur yang belum terintegrasi atau implementasikan hanya jika ruang lingkup project memang mencakupnya.

### 10.2 Navigation dan CTA

- Semua link mengarah ke route atau URL yang valid.
- CTA utama mempunyai hover, focus, active, dan disabled state yang terlihat.
- Jangan menggunakan elemen `<div>` sebagai pengganti link/button interaktif.
- Gunakan semantik link untuk navigasi dan button untuk aksi.

### 10.3 Motion

- Motion ringan dan fungsional saja: hover transition, menu open/close, atau reveal yang tidak mengganggu.
- Hindari auto-playing carousel dan gerakan dekoratif terus-menerus.
- Hormati `prefers-reduced-motion`.
- Jangan menjadikan animasi sebagai satu-satunya cara menyampaikan informasi.

---

## 11. Accessibility, SEO, dan kualitas teknis

### 11.1 Accessibility

- Struktur heading benar dan berurutan.
- Kontras teks dan tombol harus terbaca.
- Semua kontrol dapat digunakan dengan keyboard.
- Focus state terlihat.
- Menu mobile memiliki state expanded/collapsed yang benar dan dapat ditutup dengan Escape bila berupa dialog/drawer.
- Input memiliki label, petunjuk, dan pesan validasi.
- Gambar informatif memiliki alt text; dekoratif tidak membebani screen reader.
- Jangan memakai warna saja untuk menunjukkan status atau kategori aktif.

### 11.2 SEO dan metadata

Gunakan mekanisme SEO yang sudah ada di framework/project.

Setidaknya per artikel:

- title dan meta description yang berasal dari data artikel.
- canonical URL bila project sudah mendukungnya.
- Open Graph title, description, dan image.
- URL slug yang stabil.
- struktur heading dan konten semantik.
- structured data Article/NewsArticle hanya jika data yang diperlukan benar-benar tersedia dan format sesuai.

Jangan menambahkan metadata yang mengarang tanggal, penulis, organisasi, atau informasi editorial.

### 11.3 Performance

- Hindari dependency dan script pihak ketiga yang tidak diperlukan.
- Optimalkan gambar dan font.
- Minimalkan layout shift.
- Jangan mengirim semua konten artikel bila halaman hanya membutuhkan daftar ringkas.
- Gunakan strategi caching/fetching yang sudah dipakai project.
- Pastikan interaksi dasar dapat berjalan tanpa animasi berat.

---

## 12. Data contract — ikuti sumber data aktual

Bagian ini menjelaskan informasi yang dibutuhkan oleh UI, bukan perintah untuk membuat schema database baru.

Satu item artikel idealnya dapat menyediakan informasi berikut, sejauh memang tersedia di project:

| Field konseptual | Kegunaan |
|---|---|
| ID | Identitas stabil artikel |
| Slug/permalink | URL detail artikel |
| Title | Headline |
| Excerpt/dek | Ringkasan singkat |
| Body/content | Isi artikel |
| Category | Label kategori |
| Content type | Artikel, kolom, wawancara, atau esai jika dibedakan |
| Author | Penulis |
| Published date | Tanggal publikasi |
| Featured image | Gambar utama |
| Image alt/caption/credit | Aksesibilitas dan atribusi |
| Reading time | Estimasi waktu baca jika tersedia |
| Featured/editor's pick | Status pilihan redaksi bila digunakan |

**Penting**: mapping field di atas ke nama field aktual yang ada. Jangan memigrasikan schema hanya untuk memakai nama field ini.

Jika beberapa field tidak tersedia:

- Sembunyikan metadata yang tidak ada.
- Jangan menampilkan teks `undefined`, `null`, atau placeholder teknis.
- Jangan mengarang penulis, waktu baca, caption, atau tanggal.
- Gunakan fallback gambar hanya jika project sudah mempunyai fallback yang pantas.

---

## 13. Content tone dan editorial presentation

### 13.1 Tone of voice

- Kritis, tetapi tidak menggurui.
- Lugas, tetapi tidak dangkal.
- Berani, tetapi tidak clickbait.
- Reflektif, terbuka, dan menghargai konteks.

### 13.2 Headline

- Headline dapat memancing rasa ingin tahu tanpa menjanjikan sesuatu yang tidak dibahas artikel.
- Hindari penggunaan kapital semua pada judul artikel.
- Maksimalkan keterbacaan pada 2–4 baris di desktop dan beberapa baris di mobile.
- Kategori dan metadata membantu pembaca memahami konteks sebelum membuka artikel.

Contoh copy demonstrasi dari arah visual (bukan konten faktual):

- `Kota, Manusia, dan Kebisingannya`
- `Industri Farmasi di Tengah Transisi Hijau`
- `Kenapa Kita Masih Suka Koleksi Barang Fisik?`
- `Teknologi, Etika, dan Batas Manusia`

Gunakan artikel asli project jika tersedia; contoh di atas hanya untuk menjelaskan panjang dan gaya headline.

---

## 14. Implementation plan yang disarankan

Implementasikan dalam tahapan kecil agar risiko terhadap project berjalan tetap rendah.

### Phase 0 — Repository reconnaissance

Deliverable:

- Ringkasan stack aktual.
- Daftar route dan halaman.
- Daftar fitur yang harus dipertahankan.
- Lokasi komponen dan asset yang relevan.
- Rencana file yang akan diubah.

### Phase 1 — Foundation

- Tambahkan/selaraskan color, typography, spacing, dan layout tokens.
- Rapikan global background, text color, link, button, dan divider.
- Siapkan logo variants jika file asset sudah tersedia.
- Pastikan perubahan tidak merusak halaman yang sudah ada.

### Phase 2 — Homepage

- Header desktop/mobile.
- Hero editorial dan kolase visual.
- Pilihan Redaksi.
- Artikel terbaru dan kategori.
- Newsletter banner (hanya integrasi nyata jika tersedia).
- Footer.

### Phase 3 — Editorial pages

- Indeks artikel.
- Detail artikel.
- Template Kolom/Wawancara/Esai sesuai struktur route dan data aktual.
- About page jika route tersedia atau termasuk scope project.

### Phase 4 — Responsive dan polish

- Perbaiki semua breakpoint.
- Uji menu, filter, CTA, search, dan form.
- Perbaiki loading/empty/error states.
- Pastikan typography dan gambar stabil.

### Phase 5 — Verification

Jalankan perintah yang memang disediakan project, misalnya lint, type-check, unit test, e2e test, dan production build. Jangan mengklaim test berhasil jika belum dijalankan.

---

## 15. Acceptance criteria

Implementasi dianggap memenuhi spesifikasi apabila:

### Visual

- [ ] Tampilan menggunakan identitas ivory, terracotta, charcoal, stone, dan burnt orange sesuai fungsi.
- [ ] Plus Jakarta Sans digunakan untuk UI/headline dan Literata untuk editorial body bila font tersedia.
- [ ] Header terasa ringan dan memiliki hierarki navigasi yang jelas.
- [ ] Hero mempunyai headline dominan, deskripsi, CTA, dan kolase visual yang seimbang.
- [ ] Pilihan Redaksi membedakan satu konten unggulan dari artikel pendukung.
- [ ] Kartu artikel memiliki hierarki kategori, headline, gambar, dan metadata.
- [ ] Detail artikel nyaman dibaca dalam kolom yang tidak terlalu lebar.
- [ ] Newsletter banner mempunyai visual berbeda namun tetap satu identitas.
- [ ] Radius, border, dan shadow tetap minimal.

### Responsive

- [ ] Tidak ada horizontal overflow pada viewport yang diuji.
- [ ] Navigasi desktop berubah menjadi navigasi mobile yang dapat digunakan.
- [ ] Hero dan kolase tersusun ulang pada mobile tanpa menutup konten.
- [ ] Grid artikel beradaptasi secara bertahap sesuai lebar viewport.
- [ ] Ukuran headline, body, metadata, dan tombol tetap terbaca.

### Functionality

- [ ] Semua link navigasi menuju route/URL valid.
- [ ] CTA utama melakukan aksi yang benar.
- [ ] Filter/pagination/search berfungsi jika fitur tersebut tersedia.
- [ ] Newsletter tidak menampilkan success palsu.
- [ ] Loading, empty, dan error state ditangani.
- [ ] Data artikel berasal dari sumber aktual project.

### Project integrity

- [ ] Stack dan struktur project yang sudah ada dipertahankan.
- [ ] Tidak ada fitur lama yang rusak atau terhapus tanpa alasan.
- [ ] Tidak ada dependency besar yang ditambahkan tanpa kebutuhan.
- [ ] Lint/type-check/test/build yang tersedia dijalankan dan hasilnya dilaporkan.
- [ ] Tidak ada console error kritis atau broken asset pada alur utama.

---

## 16. Checklist laporan Codex setelah implementasi

Setelah selesai, Codex harus menyampaikan:

1. Ringkasan kondisi project yang ditemukan sebelum perubahan.
2. Pendekatan desain yang diterapkan dan bagian mockup yang diadaptasi.
3. Daftar file yang dibuat/diubah.
4. Fitur existing yang dipertahankan.
5. Route/halaman yang sudah diperbarui.
6. Perintah test/lint/build yang dijalankan beserta hasil sebenarnya.
7. Integrasi atau asset yang belum tersedia dan masih membutuhkan tindak lanjut.
8. Catatan keputusan desain yang berbeda dari referensi dan alasannya.

Jangan hanya menjawab bahwa desain sudah selesai. Jelaskan apa yang benar-benar diimplementasikan dan apa yang belum.

---

## 17. Ringkasan arahan visual untuk agent

Saat menerjemahkan dokumen ini ke kode, prioritaskan kesan berikut:

> **Independent editorial publication — warm ivory canvas, terracotta identity, expressive typography, documentary photography, restrained orange geometry, precise grid, and generous whitespace.**

Referensi bukan template pixel-perfect. Ia adalah arah visual. Hasil akhir harus terlihat dan terasa seperti Distrik Berisik, sekaligus tetap menjadi bagian dari project yang sudah ada.
