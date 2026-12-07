---
version: alpha
name: Distrik Berisik
description: Panduan desain editorial untuk situs publik Distrik Berisik, dengan tata letak galeri dan palet coklat terracotta.
colors:
  ink: "#38231C"
  paper: "#F2E3D6"
  card: "#FFF6EC"
  inset: "#E9D2C0"
  muted-ink: "#63483A"
  rule: "#8B6351"
  primary: "#873B25"
  clay-light: "#E3A387"
  clay: "#AD6247"
  accent: "#EBC2AD"
  focus: "#684333"
typography:
  display:
    fontFamily: Playfair Display Variable
    fontSize: "clamp(2.5rem, 5vw, 4rem)"
    fontWeight: 700
    lineHeight: 1
  page-title:
    fontFamily: Playfair Display Variable
    fontSize: "clamp(2.05rem, 5.65vw, 4.6rem)"
    fontWeight: 800
    lineHeight: 1.02
  section-title:
    fontFamily: Playfair Display Variable
    fontSize: "clamp(1.85rem, 4.7vw, 3.4rem)"
    fontWeight: 700
    lineHeight: 1.1
  body:
    fontFamily: Inter Variable
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: Inter Variable
    fontSize: 0.75rem
    fontWeight: 650
    lineHeight: 1.4
    letterSpacing: 0.09em
rounded:
  none: 0px
  control: 8px
spacing:
  content-max: 1280px
  measure: 66ch
  gutter: "clamp(1rem, 3vw, 1.5rem)"
  section: "clamp(2.75rem, 6vw, 6rem)"
  column-gap: "clamp(1.5rem, 4vw, 3rem)"
  touch-target: 44px
  rule: 1px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.card}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    minHeight: "{spacing.touch-target}"
  button-on-dark:
    backgroundColor: "{colors.clay-light}"
    textColor: "{colors.ink}"
    minHeight: "{spacing.touch-target}"
  button-outline:
    backgroundColor: transparent
    textColor: "{colors.ink}"
    borderColor: "{colors.rule}"
    rounded: "{rounded.control}"
    minHeight: "{spacing.touch-target}"
  publication-card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    borderColor: "{colors.rule}"
    rounded: "{rounded.none}"
  media-caption:
    backgroundColor: "{colors.inset}"
    textColor: "{colors.muted-ink}"
    typography: "{typography.body}"
  input-field:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    borderColor: "{colors.rule}"
    focusColor: "{colors.focus}"
    rounded: "{rounded.control}"
    minHeight: "{spacing.touch-target}"
---

# Distrik Berisik

## Gambaran umum

Distrik Berisik mempertemukan kreator, jurnalis, dan organisasi media. Beranda mengalir dari pembuka bergambar ke galeri Ekosistem, katalog Newstrict dan Riset, Program, Tools, Alliance dan Discovery Sessions, LEGACY, Our People, dukungan, lalu kontak. Menu utama membuka bagian terkait dalam satu halaman. Tautan di dalam tiap bagian membuka halaman permanen untuk kebutuhan seperti membaca artikel, menjalankan alat lengkap, atau mengajukan keanggotaan.

**Dasar yang sudah berjalan.** Situs memakai coklat terracotta, Playfair Display, Inter, media yang dapat dikelola melalui CMS, dan komponen interaktif yang terhubung ke rute publik. Dokumen ini menetapkan arah desain publik. Panel admin berfungsi untuk pengelolaan konten dan permintaan masuk.

**Arah visual.** Ambil cara galeri menata objek dan keterangan. Sejajarkan judul, gambar, dan baris indeks pada garis yang sama. Gunakan garis tipis untuk memisahkan entri dan beri ruang kosong di sekitar judul utama. Pertahankan tekstur kertas secara ringan pada hero atau pengantar. Buat batas kartu publikasi dan bingkai media tegas dengan sudut siku. Gunakan sudut 8 px pada kontrol. Arah ini mengacu pada template museum 8B. [Referensi desain](./docs/reference/museum-website-template-with-agent-skill-for-ai-coding-free--v1/DESIGN.md)

## Warna dan tipografi

- Gunakan latar krem untuk halaman baca, warna kertas yang lebih pekat untuk panel pengantar, serta permukaan kartu yang lebih terang untuk publikasi dan formulir.
- Gunakan tinta coklat untuk teks, masthead, hero, dan footer. Terracotta tua menandai aksi utama, tautan, dan indikator aktif di permukaan terang. Gunakan terracotta muda dengan teks tinta pada permukaan gelap. Garis pembatas memakai coklat yang lebih lunak daripada tinta.
- Gunakan Playfair Display untuk judul dan Inter untuk paragraf, metadata, navigasi, serta label. Ratakan judul, teks isi, dan caption ke kiri. Jaga lebar teks panjang sekitar 66 karakter. Huruf kapital dengan jarak renggang dipakai untuk label ringkas. Judul dan label boleh membungkus ketika ruang menyempit.

## Tata letak dan rute

Mulai dengan satu kolom pada layar sempit. Susun hero, pasangan kartu, panel sesi, atau alat dalam dua kolom asimetris mulai 900 px saat keduanya punya ruang yang cukup. Pada beranda, bidang warna dapat memenuhi layar sementara isi tetap berada dalam wadah 1280 px. Susunan baca artikel tetap satu kolom. Catatan atau metadata dapat menempati kolom pendamping di layar lebar.

| Bagian | Susunan dan tujuan |
| --- | --- |
| [Beranda](/) dan [Manifesto](/about/manifesto) | Hero dengan judul, pengantar, tautan Find Your Path dan Creator DNA, serta ilustrasi studio ber-caption. Manifesto diikuti tiga jalur untuk kreator, jurnalis, dan media. |
| [Ekosistem](/ecosystem) | Empat entri dengan judul, keterangan pendek, dan tautan langsung ke Alliance, Program, Riset, dan LEGACY. Gunakan garis dan ukuran bidang untuk memberi hierarki. |
| [Newstrict](/newstrict) dan [Riset](/research) | Daftar publikasi dengan judul, ringkasan, dan metadata yang tersedia. Gunakan filter Newstrict untuk rubrik yang memiliki artikel terbit. Halaman artikel menempatkan sumber dan catatan koreksi dekat isi. |
| [Program](/programs) | Pilihan program berada di atas panel detail yang aktif. Pilihan boleh membungkus di mobile. Buku program Elias tetap menjadi tampilan khusus di halaman ini. |
| [Tools](/tools) | Coba Cepat menempatkan pilihan dan hasil Find Your Path bersebelahan dengan progres Quality Check pada layar lebar. Masing-masing memiliki tautan ke alat lengkap. |
| [Alliance](/alliance) dan [Discovery Sessions](/alliance/discovery-session) | Daftar sesi mencantumkan audiens dan manfaat yang tersedia. Panel permintaan sesi berada di samping pada desktop dan di bawah daftar pada mobile. |
| [LEGACY](/legacy), [Our People](/people), dan [100 Voices](/100-voices) | Layanan LEGACY memakai indeks ringkas. Tata kelola dan 100 Voices tampil sebagai dua entri yang masing-masing tertaut langsung. |
| [Dukungan](/support) dan [Kontak](/contact) | Pisahkan aksi pendanaan, kemitraan, dan kontak. Susun navigasi serta kontak resmi pada footer. |

## Komponen dan media

- **Masthead.** Pertahankan navigasi lengket, status halaman aktif melalui garis bawah, dan menu mobile yang dapat ditutup dengan Escape. Beri fokus keyboard yang terlihat pada tautan dan tombol.
- **Tombol dan panel pilihan.** Tombol utama memakai terracotta. Tombol outline memakai garis tipis. Untuk pemilih program dan alat, tandai pilihan aktif dengan warna dan status programatik. Pertahankan tinggi area sentuh sedikitnya 44 px.
- **Kartu publikasi dan gambar.** Susun gambar, metadata, judul, dan ringkasan dalam urutan baca. Gunakan caption untuk konteks dan kredit yang tersedia. Pakai slot CMS seperti `hero-portrait`, `home-story`, `insights-editorial`, dan `research-fieldwork` sesuai halaman. Ilustrasi studio menjadi pengganti bawaan untuk hero. Pertahankan alt text yang sesuai dan tampilkan hanya publikasi serta profil yang memenuhi aturan rilis dan persetujuan.
- **Formulir.** Letakkan label di atas field, pesan kesalahan dekat input atau proses terkait, dan konfirmasi dengan nomor referensi ketika server mengembalikannya. Gunakan tautan resmi dari CMS bila ada, formulir internal ketika penerimaan aktif, dan halaman kontak sebagai jalur cadangan. Bagian yang dimuat menampilkan status. Koleksi kosong memberi akses ke halaman utama koleksi saat tersedia.

## Interaksi dan aksesibilitas

Gunakan adegan CSS dari template 8B pada beranda, dengan struktur adegan yang mengikuti referensi. Pembuka memakai dua lapis gambar dengan lensa dan panel keterangan. Enam panel galeri bergerak menyamping mengikuti gulir vertikal, dengan pergeseran gambar, judul, dan garis aksen pada laju berbeda. Newstrict menyatukan tiga lapis warna. Panel arsip bergeser dari sisi, lensa Riset bergerak di atas gambar, kartu sesi masuk sambil berputar, LEGACY berubah dari monokrom ke warna, dan kolom kontak naik bertahap. Gambar Tools menyempit ke kolomnya di desktop dan mengecil dari ukuran awal di mobile. Galeri tampil sebagai grid statis saat reduced motion aktif, ketika galeri menerima fokus keyboard, dan pada browser tanpa dukungan animasi gulir. Gunakan garis fokus yang kontras pada bidang terang dan gelap serta rasio kontras teks minimal 4,5:1. Status pilihan, galat, dan progres harus dapat dipahami lewat teks atau atribut aksesibilitas.

Periksa tampilan di 320, 390, 768, 900, dan 1440 px, terutama judul panjang, baris pilihan yang membungkus, urutan tab, dan halaman tanpa gambar CMS. Periksa filter Newstrict, kedua tujuan Our People, pemilih program, progres Quality Check, dan permintaan sesi dengan kanal yang tersedia di lingkungan uji.
