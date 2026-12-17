---
version: alpha
name: Distrik Berisik
description: Panduan desain editorial untuk situs publik Distrik Berisik, dengan indeks bacaan dan palet coklat terracotta.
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

Distrik Berisik mempertemukan kreator, jurnalis, dan organisasi media. Alur beranda mengikuti referensi pengguna, dari poster dan manifesto hingga Our People, 100 Voices, dan kontak. Navigasi beranda membuka bagian terkait. Navigasi di halaman dalam membuka rute permanen.

**Dasar yang sudah berjalan.** Situs memakai coklat terracotta, Playfair Display, Inter, media yang dapat dikelola melalui CMS, dan komponen interaktif yang terhubung ke rute publik. Dokumen ini menetapkan arah desain publik. Panel admin berfungsi untuk pengelolaan konten dan permintaan masuk.

**Arah visual.** Poster beranda memakai bentuk cetak dan palet terracotta sebagai identitas Distrik Berisik. Halaman dalam diawali judul dan pengantar yang rata dengan isi. Garis tipis memberi batas antarentri tanpa menambah kotak di tiap kelompok. Playfair Display menandai judul editorial dan Inter menjaga keterbacaan pada teks isi, label formulir, dan indeks.

## Warna dan tipografi

- Gunakan latar krem untuk halaman baca, warna kertas yang lebih pekat untuk panel pengantar, serta permukaan kartu yang lebih terang untuk publikasi dan formulir.
- Gunakan tinta coklat untuk teks, masthead, hero, dan footer. Terracotta tua menandai aksi utama, tautan, dan indikator aktif di permukaan terang. Gunakan terracotta muda dengan teks tinta pada permukaan gelap. Garis pembatas memakai coklat yang lebih lunak daripada tinta.
- Gunakan Playfair Display untuk judul dan Inter untuk paragraf, metadata, navigasi, serta label. Ratakan judul, teks isi, dan caption ke kiri. Jaga lebar teks panjang sekitar 66 karakter. Huruf kapital dengan jarak renggang dipakai untuk label ringkas. Judul dan label boleh membungkus ketika ruang menyempit.

## Tata letak dan rute

Mulai dengan satu kolom pada layar sempit. Susun hero, pasangan kartu, panel sesi, atau alat dalam dua kolom asimetris mulai 900 px saat keduanya punya ruang yang cukup. Pada beranda, bidang warna dapat memenuhi layar sementara isi tetap berada dalam wadah 1280 px. Susunan baca artikel tetap satu kolom. Catatan atau metadata dapat menempati kolom pendamping di layar lebar.

| Bagian | Susunan dan tujuan |
| --- | --- |
| [Beranda](/) dan [Manifesto](/about/manifesto) | Hero memakai poster editorial dan tautan ke Tools serta Ekosistem. Manifesto diikuti tiga jalur untuk kreator, jurnalis, dan media. |
| [Ekosistem](/ecosystem) | Empat entri dengan judul, keterangan pendek, dan tautan langsung ke Alliance, Program, Riset, dan LEGACY. Gunakan garis dan ukuran bidang untuk memberi hierarki. |
| [Newstrict](/newstrict) dan [Riset](/research) | Newstrict memakai satu sorotan dengan foto dari CMS, lalu daftar dengan thumbnail dan metadata. Saat koleksi kosong, foto pengantar menjelaskan rubrik. Riset memakai daftar publikasi dan halaman artikel menempatkan sumber serta catatan koreksi dekat isi. |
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

Pergantian pilihan program dan filter mempertahankan fokus pada kontrol. Menu ponsel bisa ditutup dengan Escape. Foto utama Newstrict memakai lapisan gelap agar judul terbaca di bagian bawah foto. Potret Our People hanya ditampilkan ketika sumbernya sesuai dengan profil; kursi usulan ditampilkan dengan peran dan status. Admin memakai warna netral agar tindakan penerbitan dan pesan status mudah dibedakan. Status pilihan, galat, dan progres dapat dipahami lewat teks atau atribut aksesibilitas.

Periksa tampilan di 320, 390, 768, 900, dan 1440 px, terutama judul panjang, baris pilihan yang membungkus, urutan tab, dan halaman tanpa gambar CMS. Periksa filter Newstrict, kedua tujuan Our People, pemilih program, progres Quality Check, dan permintaan sesi dengan kanal yang tersedia di lingkungan uji.
