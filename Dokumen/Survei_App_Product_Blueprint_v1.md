# SURVEI APP --- PRODUCT BLUEPRINT

**Dokumen sumber utama untuk perencanaan, desain, dan pengembangan
produk**\
**Versi:** 1.0\
**Status:** Arah produk dan prinsip dasar disepakati; detail teknis
dapat dikembangkan bertahap.

------------------------------------------------------------------------

## 1. Tujuan Dokumen

Dokumen ini menjadi sumber acuan utama (*source of truth*) bagi AI,
desainer, developer, dan tim produk saat merancang atau membangun Survei
App.

Gunakan dokumen ini untuk: - Memahami visi, konsep, dan DNA produk. -
Menjaga konsistensi istilah, pengalaman pengguna, dan desain. -
Menentukan struktur menu dan alur kerja. - Menjadi konteks saat membuat
UI, database, fitur, prompt AI, dan kode. - Mencegah keputusan baru yang
bertentangan dengan arah produk.

**Aturan penting:** Jangan menganggap semua fitur harus selesai
sekaligus. Bangun produk dengan visi lengkap, tetapi implementasikan
secara bertahap. Prioritas versi pertama adalah satu alur penelitian
yang benar-benar selesai dari ide sampai laporan.

------------------------------------------------------------------------

## 2. Ringkasan Produk

### Nama kerja

**Survei App** --- nama kerja. Nama final/branding masih dapat
ditetapkan kemudian.

### Definisi singkat

Survei App adalah platform kerja penelitian dan survei berbantuan AI
yang membantu pengguna memulai dari ide atau dokumen, menyusun rencana
penelitian, membuat pertanyaan, mengumpulkan jawaban, mengolah data,
menganalisis hasil, hingga menghasilkan laporan.

### Janji utama

**Dari ide sampai laporan, dalam satu ruang kerja.**

### Prinsip produk

**Simple tampilan, powerful di dalamnya.**

Pengguna melihat antarmuka yang sederhana, jelas, dan tidak menakutkan.
Di baliknya tersedia perangkat penelitian yang lengkap dan dapat
digunakan sesuai kebutuhan.

### Bukan sekadar

-   Aplikasi pembuat formulir.
-   Pengganti Google Forms saja.
-   Chatbot yang hanya memberi saran penelitian.
-   Alat statistik yang berdiri sendiri.

Survei App adalah **ruang kerja penelitian terpadu** (*integrated
research workspace*).

------------------------------------------------------------------------

## 3. Visi dan Sasaran Pengguna

### Visi

Membuat proses penelitian, survei, dan pengolahan hasil lebih mudah
dijalankan oleh siapa pun, tanpa menghilangkan ketelitian dan kualitas
ilmiah.

### Sasaran pengguna

Platform dirancang multi-domain sejak awal, dengan prioritas pengguna
awal: 1. Mahasiswa S1. 2. Mahasiswa S2. 3. Mahasiswa S3.

Pengembangan berikutnya dapat melayani: - Dosen dan peneliti. - Sekolah
dan lembaga pendidikan. - Pelaku usaha dan tim pemasaran. - Instansi
pemerintah dan organisasi. - HR, komunitas, dan lembaga layanan. -
Penyelenggara program dan kegiatan.

### Konsekuensi desain

Jangan membuat produk hanya cocok untuk mahasiswa. Istilah dan
pengalaman utama harus cukup sederhana untuk pengguna bisnis,
pendidikan, organisasi, dan masyarakat. Istilah akademik tetap tersedia
ketika diperlukan, tetapi bukan bahasa utama semua layar.

------------------------------------------------------------------------

## 4. DNA Produk

Tiga DNA utama wajib menjadi dasar setiap keputusan fitur.

### 4.1 Start from Anything --- Mulai dari Mana Saja

Pengguna dapat memulai dari: - Menulis ide atau kebutuhan sendiri. -
Menceritakan kebutuhan melalui suara. - Mengunggah proposal atau dokumen
Word/PDF. - Mengunggah kuesioner yang sudah dimiliki. - Menggunakan
contoh atau template. - Mengembangkan proyek yang sudah berjalan.

AI membantu membaca bahan dan mengubahnya menjadi rancangan kerja. AI
harus menyebutkan bagian yang belum diketahui dan tidak boleh mengarang
fakta.

### 4.2 Everything Connected --- Semua Saling Terhubung

Informasi penelitian tidak berdiri sendiri. Hubungan antarbagian harus
terjaga:

**Tujuan → Pertanyaan penelitian → Variabel → Indikator → Pertanyaan
kuesioner → Jawaban → Data → Analisis → Temuan → Laporan.**

Perubahan pada bagian penting harus memberi tahu pengguna jika bagian
lain terdampak. Jangan diam-diam mengubah data atau hasil yang sudah
disetujui.

### 4.3 One-Click Research --- Proses Terpadu

Pengguna dapat menjalankan proses yang rumit melalui langkah yang
mudah: - Memeriksa kualitas pertanyaan. - Mengumpulkan dan memantau
jawaban. - Menyiapkan data untuk analisis. - Membuat tabel dan grafik. -
Menjalankan analisis yang didukung. - Mendapatkan penjelasan hasil dari
AI. - Menyusun laporan yang dapat diperiksa dan diekspor.

"One-click" berarti proses dibuat ringkas, bukan berarti hasil boleh
dibuat tanpa pemeriksaan atau persetujuan pengguna.

------------------------------------------------------------------------

## 5. Prinsip Pengalaman Pengguna (UX)

### Prinsip utama

1.  **Sederhana di depan, lengkap di dalam.** Jangan menampilkan semua
    fitur sekaligus.
2.  **Mulai dari tujuan pengguna.** Gunakan tindakan yang jelas, bukan
    istilah teknis.
3.  **Bertahap.** Fitur lanjutan muncul ketika relevan.
4.  **Satu alur kerja.** Pengguna tidak perlu memindahkan pekerjaan ke
    banyak aplikasi untuk menyelesaikan proses utama.
5.  **Selalu transparan.** Tampilkan sumber data, status proses, asumsi,
    dan keterbatasan.
6.  **Pengguna tetap memegang kendali.** AI menyarankan dan membantu;
    pengguna meninjau serta menyetujui tindakan penting.
7.  **Mobile-first.** Semua alur inti harus nyaman digunakan di HP.
8.  **Online dan offline.** Pekerjaan tertentu dapat dilanjutkan tanpa
    internet dan disinkronkan kembali.

### Bahasa antarmuka

Gunakan bahasa Indonesia sehari-hari yang jelas, singkat, dan konsisten.

  Hindari sebagai label utama   Gunakan
  ----------------------------- -----------------------------
  Research Project              Proyek Saya
  Respondent                    Pengisi Survei
  Questionnaire Builder         Buat/Edit Pertanyaan
  Data Collection               Kumpulkan Jawaban
  Data Screening                Periksa Jawaban
  Statistical Analysis          Olah Data / Analisis
  Data Visualization            Grafik dan Ringkasan
  Report Generator              Buat Laporan
  Instrument Validation         Periksa Kualitas Pertanyaan
  Research Methodology          Cara Penelitian
  Distribution Campaign         Sebarkan Survei
  Sample Size                   Jumlah Responden

Istilah akademik seperti *uji validitas*, *reliabilitas*, *regresi*,
*ANOVA*, dan *SEM* tetap boleh digunakan pada fitur yang memang
membutuhkannya. Berikan penjelasan singkat dalam bahasa sederhana.

### Pola interaksi

-   Satu layar memiliki satu tindakan utama yang paling jelas.
-   Gunakan wizard/langkah bertahap untuk proses panjang.
-   Sediakan simpan otomatis untuk pekerjaan.
-   Beri konfirmasi sebelum tindakan penting seperti publikasi,
    penghapusan, atau perubahan yang berdampak pada data.
-   Tampilkan status: Draf, Perlu Ditinjau, Siap Dipublikasikan,
    Berjalan, Selesai, atau status lain yang relevan.
-   Berikan pesan kesalahan yang menjelaskan cara memperbaikinya.

------------------------------------------------------------------------

## 6. Arah Visual dan Design System

### Arah desain

**Bright, Clean, Friendly Professional.**

Tampilan harus terasa profesional, ringan, modern, bersih, dan ramah.
Hindari kesan seperti dashboard administrasi yang padat.

### Palet awal

  Peran            Warna
  ---------------- -----------
  Latar utama      `#FFFFFF`
  Latar sekunder   `#F7F9FC`
  Warna utama      `#176B55`
  Sorotan lembut   `#E7F5EF`
  Informasi        `#EAF2FF`
  Peringatan       `#FFF4DF`
  Teks utama       `#182230`
  Teks sekunder    `#64748B`

Gunakan hijau sebagai identitas utama. Biru dan amber hanya sebagai
penanda informasi/peringatan. Hindari blok warna besar dan terlalu
banyak kartu berwarna.

### Tipografi

Rekomendasi: Inter atau Plus Jakarta Sans.

Ukuran acuan: - Judul halaman: desktop 26--30 px; mobile 23--26 px. -
Judul bagian: desktop 20--22 px; mobile 18--20 px. - Judul kartu: 15--18
px. - Isi: 14--16 px. - Keterangan: 12--13 px.

### Komponen

-   Tombol utama: hijau, jelas, satu CTA dominan per area.
-   Tombol sekunder: outline.
-   Tombol tersier: teks/ghost.
-   Tinggi tombol mobile: sekitar 44--48 px.
-   Radius tombol/kartu: sekitar 10--12 px, tidak terlalu membulat.
-   Gunakan ikon yang konsisten dan mudah dikenali.
-   Prioritaskan keterbacaan, jarak yang cukup, dan batas antarbagian
    yang halus.

### Responsif

-   Rancang dari ukuran layar HP terlebih dahulu.
-   Desktop memanfaatkan ruang lebih luas tanpa mengubah logika
    navigasi.
-   Jangan sekadar mengecilkan layout desktop untuk menjadi tampilan
    mobile.
-   Tabel kompleks di HP harus memiliki tampilan alternatif yang mudah
    dibaca.

------------------------------------------------------------------------

## 7. Arsitektur Navigasi

Gunakan dua tingkat navigasi yang jelas: **menu global aplikasi** dan
**menu di dalam proyek**.

### 7.1 Header dan burger menu

Header global berisi: - Logo/nama Survei App. - Notifikasi bila
diperlukan. - Tombol burger menu.

Burger menu menampung seluruh fitur agar halaman utama tetap sederhana.

### 7.2 Menu global dalam burger menu

**A. Ruang Kerja** - Beranda - Proyek Saya - Template

**B. Rencana Penelitian** - Rencana Penelitian - Tujuan dan Pertanyaan
Penelitian - Variabel dan Indikator - Cara Penelitian - Perkiraan
Responden

**C. Survei** - Buat Survei - Editor Pertanyaan - Perpustakaan
Instrumen - Pratinjau Survei

**D. Pengumpulan Jawaban** - Sebarkan Survei - Tautan dan QR - Pengisi
Survei - Pantau Jawaban - Enumerator

**E. Data dan Analisis** - Periksa Jawaban - Data Mentah - Data Bersih -
Olah Data - Uji Validitas dan Reliabilitas - Analisis Lanjutan

**F. Hasil dan Laporan** - Grafik dan Ringkasan - Interpretasi Hasil -
Buat Laporan - Dokumen dan Ekspor

**G. AI Assistant** - Asisten Penelitian - Pemeriksa Kualitas
Pertanyaan - Bantuan Analisis - Bantuan Penulisan

**H. Kolaborasi** - Tim - Dosen Pembimbing - Berbagi Proyek - Riwayat
Aktivitas

**I. Pengaturan** - Profil - Paket dan Pembayaran - Penyimpanan dan
Sinkronisasi - Privasi dan Keamanan - Bantuan

Menu dapat disesuaikan dengan peran dan konteks pengguna. Jangan
menampilkan menu yang belum tersedia seolah-olah sudah berfungsi. Fitur
yang belum dirilis dapat disembunyikan atau diberi status "Segera
hadir".

### 7.3 Navigasi bawah mobile

Gunakan lima item utama: 1. **Beranda** 2. **Proyek** 3. **Buat** 4.
**AI** 5. **Akun**

Tombol **Buat** menjadi pintasan tindakan utama, misalnya membuat proyek
atau survei. Jangan menjadikan navigasi bawah sebagai tempat menampung
semua fitur.

### 7.4 Navigasi di dalam proyek

Saat sebuah proyek dibuka, tampilkan menu yang khusus untuk proyek
tersebut: - Ringkasan - Rencana - Pertanyaan - Sebarkan - Jawaban -
Analisis - Laporan

Di HP, menu dapat berupa tab yang dapat digeser, daftar ringkas, atau
submenu. Di desktop dapat menggunakan sidebar proyek. Pastikan pengguna
selalu tahu sedang berada di proyek mana.

------------------------------------------------------------------------

## 8. Rancangan Halaman Utama

### 8.1 Beranda

Tujuan: membantu pengguna melanjutkan pekerjaan atau memulai proyek
baru.

Konten utama: - Sapaan singkat. - Tombol **Buat Proyek Baru**. -
Ringkasan jumlah proyek aktif. - Ringkasan jawaban terkumpul. - Daftar
proyek terakhir. - Aktivitas terbaru. - Status sinkronisasi jika ada
pekerjaan offline.

Jangan memenuhi beranda dengan grafik dan statistik yang tidak membantu
tindakan berikutnya.

### 8.2 Proyek Saya

-   Daftar proyek dalam bentuk kartu atau tabel responsif.
-   Pencarian dan filter status.
-   Nama proyek, jenis, tanggal diperbarui, dan progres.
-   Tindakan lanjut yang jelas: Buka, Lanjutkan, atau Lihat Laporan.

### 8.3 Buat Proyek Baru

Berikan beberapa cara memulai: - Mulai dari ide. - Unggah
proposal/dokumen. - Gunakan template. - Impor kuesioner yang sudah
ada. - Tulis kebutuhan sendiri.

Jangan memaksa pengguna mengisi semua detail di awal. AI dapat membantu
melengkapi rancangan secara bertahap.

------------------------------------------------------------------------

## 9. Modul Produk

### 9.1 Ruang Proyek

Setiap penelitian/survei menjadi satu proyek yang menyimpan seluruh
pekerjaan, file, pertanyaan, jawaban, analisis, laporan, anggota, dan
riwayat perubahan.

### 9.2 AI Perancang Penelitian

Membantu mengubah ide atau dokumen menjadi rancangan awal: -
Judul/topik. - Latar belakang dan masalah. - Tujuan penelitian. -
Pertanyaan penelitian. - Variabel dan indikator. - Hipotesis bila
relevan. - Metode dan pendekatan. - Populasi dan jumlah responden. -
Rekomendasi analisis.

Semua hasil AI adalah draf. Tampilkan bagian yang berasal dari dokumen,
hasil inferensi AI, dan bagian yang masih perlu dikonfirmasi.

### 9.3 Pembuat Pertanyaan

-   Pilihan ganda.
-   Jawaban singkat/panjang.
-   Skala Likert.
-   Angka, tanggal, pilihan ganda banyak.
-   Pertanyaan wajib/opsional.
-   Logika percabangan.
-   Validasi jawaban.
-   Pengaturan urutan.
-   Pratinjau tampilan pengisi survei.

AI dapat memeriksa pertanyaan yang ambigu, menggiring jawaban,
mengandung dua pertanyaan sekaligus, atau tidak sesuai indikator. AI
tidak boleh menyatakan instrumen otomatis valid hanya karena telah
diperiksa.

### 9.4 Perpustakaan Instrumen

-   Template kuesioner berdasarkan bidang.
-   Informasi sumber dan sitasi.
-   Informasi lisensi atau izin penggunaan.
-   Versi dan tanggal pembaruan.

Jangan menganggap instrumen bebas digunakan atau tervalidasi tanpa
bukti.

### 9.5 Sebarkan Survei

-   Tautan publik.
-   QR code.
-   Tombol berbagi WhatsApp.
-   Penyematan di website bila tersedia.
-   Kode sumber kanal distribusi.
-   Target dan kuota responden.
-   Pemantauan jumlah jawaban.

Integrasi otomatis WhatsApp harus menggunakan jalur resmi WhatsApp
Business Platform dan persetujuan yang sesuai. Berbagi tautan melalui
WhatsApp tidak sama dengan otomasi pesan.

### 9.6 Halaman Pengisi Survei

Halaman publik harus sangat sederhana: - Cepat dibuka di HP. - Instruksi
singkat. - Pertanyaan mudah dibaca. - Indikator progres. - Simpan
jawaban dengan aman. - Pesan selesai yang jelas. - Tidak mewajibkan
login kecuali memang diperlukan.

### 9.7 Data dan Pemeriksaan Jawaban

Pisahkan: - Data mentah. - Data yang ditandai untuk diperiksa. - Data
bersih/siap analisis.

Pemeriksaan dapat menandai: - Jawaban duplikat. - Waktu pengisian tidak
wajar. - Pola jawaban sama terus-menerus. - Jawaban tidak konsisten. -
Isian yang tidak lengkap.

**Aturan:** sistem memberi tanda dan alasan untuk ditinjau manusia.
Jangan otomatis membuang jawaban hanya karena terlihat tidak biasa.
Simpan data mentah tanpa perubahan dan catat setiap keputusan
penyaringan.

### 9.8 Laboratorium Analisis

Mulai dari metode yang benar-benar dapat diuji: - Statistik
deskriptif. - Distribusi dan frekuensi. - Korelasi. - Uji validitas dan
reliabilitas. - Uji beda dan metode inferensial terpilih. - Regresi
sesuai dukungan metode dan asumsi.

Pengembangan lanjutan: - EFA/CFA. - SEM/PLS-SEM. - Analisis
kualitatif. - Mixed methods.

Jangan menampilkan metode sebagai tersedia sebelum perhitungan, asumsi,
dan hasilnya diuji.

### 9.9 Analisis Kualitatif

Tahap lanjutan: - Impor jawaban teks/transkrip. - Pemberian kode. -
Pengelompokan tema. - Kutipan pendukung. - Jejak dari tema ke jawaban
asli.

### 9.10 AI Report Studio

Membantu membuat: - Ringkasan eksekutif. - Hasil penelitian. - Tabel dan
grafik. - Interpretasi. - Kesimpulan dan saran. - Draf bagian laporan,
termasuk Bab IV/V bila sesuai kebutuhan akademik. - Ekspor Word, PDF,
Excel, dan CSV.

Setiap angka dan klaim harus dapat ditelusuri ke data atau hasil
analisis. AI tidak boleh membuat angka, hasil uji, kutipan, atau
referensi palsu. Laporan harus dapat diperiksa dan diedit sebelum
diekspor.

### 9.11 AI Assistant

Asisten harus memahami konteks proyek yang sedang dibuka, bukan hanya
menjawab pertanyaan umum.

Kemampuan: - Menjelaskan istilah dan metode. - Menyarankan langkah
berikutnya. - Memeriksa konsistensi antarbagian. - Membantu membaca
hasil. - Membantu menyusun narasi laporan.

AI tidak boleh mengubah data, menjalankan publikasi, atau menyetujui
keputusan penting tanpa tindakan pengguna.

### 9.12 Kolaborasi

-   Pemilik proyek.
-   Mahasiswa/peneliti.
-   Dosen pembimbing.
-   Anggota tim.
-   Enumerator.

Sediakan peran dan izin yang berbeda, komentar, persetujuan, dan riwayat
aktivitas.

------------------------------------------------------------------------

## 10. Alur Utama V1: Dari Ide sampai Laporan

Versi pertama harus menyelesaikan satu perjalanan pengguna secara utuh.

1.  Pengguna membuat proyek.
2.  Pengguna memasukkan ide atau mengunggah dokumen.
3.  AI membantu menyusun rencana penelitian.
4.  Pengguna meninjau tujuan, variabel, indikator, dan metode.
5.  Pengguna membuat atau memperbaiki pertanyaan.
6.  Pengguna melihat pratinjau dan menyetujui survei.
7.  Pengguna menerbitkan tautan/QR.
8.  Pengisi mengisi survei melalui HP.
9.  Sistem mengumpulkan dan menyimpan jawaban.
10. Sistem memeriksa kualitas dan memberi tanda pada jawaban yang perlu
    ditinjau.
11. Pengguna menyiapkan data untuk analisis.
12. Sistem menjalankan statistik yang didukung.
13. AI menjelaskan hasil berdasarkan keluaran analisis.
14. Pengguna meninjau tabel, grafik, dan narasi.
15. Pengguna membuat dan mengekspor laporan.

### Prioritas V1

-   Satu alur kuantitatif dasar yang benar-benar berfungsi.
-   Pembuatan dan pengeditan pertanyaan.
-   Publikasi survei melalui tautan dan QR.
-   Pengumpulan jawaban.
-   Pemeriksaan data dasar.
-   Ekspor data.
-   Statistik deskriptif dan metode dasar terpilih.
-   Interpretasi AI berbasis hasil aktual.
-   Pembuatan laporan.
-   Persetujuan dan jejak perubahan.

### Jangan dipaksakan masuk V1

-   Semua metode statistik sekaligus.
-   SEM/PLS-SEM lengkap.
-   Otomasi WhatsApp penuh.
-   Jaringan responden publik.
-   Marketplace instrumen.
-   White-label kampus.
-   Seluruh fitur kualitatif dan mixed methods tingkat lanjut.

Fitur tersebut dapat masuk rilis lanjutan setelah alur utama stabil.

------------------------------------------------------------------------

## 11. Dukungan Online dan Offline

Offline adalah bagian dari rancangan produk, bukan tambahan belakangan.

### Mode offline pembuat/pengelola

Pengguna dapat: - Membuka proyek yang pernah tersimpan di perangkat. -
Melanjutkan draf. - Mengedit pertanyaan. - Melihat data yang sudah
tersinkron. - Menyimpan perubahan dalam antrean sinkronisasi.

### Mode offline pengisi survei

Jika survei sudah disiapkan untuk akses offline: - Pengisi dapat membuka
survei yang tersimpan di perangkat. - Mengisi jawaban tanpa internet. -
Menyimpan jawaban lokal. - Mengirim ketika koneksi kembali tersedia.

### Batasan yang harus dijelaskan

AI berbasis server, publikasi, WhatsApp, dan fitur online lainnya
memerlukan koneksi. Jangan menjanjikan seluruh aplikasi berfungsi penuh
tanpa internet.

### Aturan teknis

-   Gunakan ID unik untuk setiap perubahan dan jawaban.
-   Sediakan antrean sinkronisasi.
-   Cegah pengiriman ganda (*idempotent sync*).
-   Tangani konflik versi dengan jelas.
-   Tampilkan status seperti "3 jawaban menunggu sinkronisasi".
-   Simpan lokal dengan aman dan batasi data sensitif.
-   Jangan menimpa perubahan pengguna tanpa pemberitahuan.

------------------------------------------------------------------------

## 12. Prinsip Data, AI, dan Keamanan

### Kebenaran data

-   Data mentah tidak boleh ditimpa oleh proses pembersihan.
-   Data bersih harus memiliki asal-usul dan aturan yang tercatat.
-   Setiap analisis menyimpan metode, parameter, versi data, dan versi
    mesin analisis.
-   Setiap laporan terhubung ke hasil analisis yang menjadi sumbernya.

### Peran AI dan mesin analisis

-   Mesin statistik deterministik menghitung angka.
-   AI membantu memilih metode, menjelaskan asumsi, dan menafsirkan
    keluaran.
-   AI tidak boleh mengarang hasil perhitungan.
-   AI harus menyatakan ketidakpastian dan keterbatasan.
-   Pengguna meninjau hasil sebelum digunakan dalam laporan.

### Privasi dan keamanan

-   Terapkan autentikasi dan kontrol akses berbasis peran.
-   Lindungi data responden dan data penelitian.
-   Gunakan kebijakan retensi, ekspor, dan penghapusan data yang jelas.
-   Catat aktivitas penting.
-   Rahasiakan kunci API di sisi server.
-   Terapkan Row Level Security (RLS) untuk data yang sesuai.
-   Gunakan tautan/token publik yang aman; jangan mengekspos ID database
    internal.
-   Rancang sesuai prinsip perlindungan data pribadi dan ketentuan yang
    berlaku di Indonesia.

------------------------------------------------------------------------

## 13. Rekomendasi Arsitektur Teknis

Arah awal yang direkomendasikan: - **Frontend:** aplikasi web responsif
berbasis PWA. - **Backend dan database:** Supabase dan PostgreSQL. -
**Login:** email dan/atau Google. - **File:** Supabase Storage. -
**AI:** API model AI melalui server, dengan keluaran terstruktur. -
**Analisis statistik:** mesin perhitungan yang deterministik dan
diuji. - **Distribusi:** tautan publik, QR, dan berbagi WhatsApp. -
**Ekspor:** DOCX, XLSX, CSV, PDF. - **Offline:** penyimpanan lokal,
antrean perubahan, dan sinkronisasi.

### Entitas data awal

-   profiles
-   projects
-   project_members
-   research_designs
-   variables
-   indicators
-   instruments
-   questionnaires
-   questions
-   questionnaire_versions
-   responses
-   answers
-   datasets
-   analyses
-   reports
-   documents
-   distribution_campaigns
-   message_logs
-   audit_logs

Struktur akhir harus ditentukan melalui desain database dan kebutuhan
akses. Daftar ini adalah peta awal, bukan skema SQL final.

------------------------------------------------------------------------

## 14. Pengujian Penerimaan Produk

Gunakan satu contoh penelitian untuk menguji keseluruhan perjalanan:

**Judul:** Pengaruh Kualitas Pelayanan dan Harga terhadap Kepuasan
Pelanggan.

Contoh rancangan: - 2 variabel bebas. - 1 variabel terikat. - 3
indikator untuk setiap variabel. - 15 pertanyaan skala Likert. - Target
100 pengisi. - Data uji coba instrumen dipisahkan dari data utama.

### Kriteria lulus

-   Pengguna dapat memulai dari ide.
-   AI menghasilkan rancangan yang dapat diedit.
-   Hubungan variabel, indikator, dan pertanyaan konsisten.
-   Survei nyaman diisi melalui HP.
-   Jawaban tersimpan dan tidak hilang.
-   Data dapat diekspor.
-   Hasil statistik cocok dengan perhitungan pembanding yang benar.
-   AI tidak mengubah angka hasil analisis.
-   Tabel, grafik, dan narasi laporan sesuai data.
-   Pengguna dapat meninjau dan menyetujui hasil.
-   Hak akses dan data responden terlindungi.
-   Status offline dan sinkronisasi dapat dipahami.

------------------------------------------------------------------------

## 15. Model Bisnis dan Peluncuran

### Arah model bisnis

Freemium dengan pilihan paket: - Gratis. - Student. - Academic/Research
Pro. - Business. - Campus/Institution. - Enterprise.

Pertimbangkan paket per proyek karena sebagian mahasiswa hanya
membutuhkan aplikasi selama satu periode penelitian.

Harga belum ditetapkan. Harga harus diuji melalui wawancara pengguna dan
perhitungan biaya AI, penyimpanan, server, serta distribusi.

### Strategi awal

-   Mulai dari mahasiswa S1--S3.
-   Uji coba dengan komunitas mahasiswa dan dosen pembimbing.
-   Jalankan program pengguna awal (*Founding Researcher*).
-   Kumpulkan masukan dari penggunaan proyek nyata.
-   Ukur penyelesaian alur dari ide sampai laporan, bukan hanya jumlah
    akun.

------------------------------------------------------------------------

## 16. Aturan Kerja untuk AI, Desainer, dan Developer

Aturan ini wajib diikuti ketika dokumen digunakan sebagai konteks
pengembangan.

1.  **Baca blueprint sebelum bekerja.** Jangan langsung membuat fitur
    berdasarkan satu instruksi terpisah tanpa memahami konteks produk.
2.  **Jaga DNA produk.** Semua keputusan harus mendukung "simple
    tampilan, powerful di dalamnya".
3.  **Jangan mengubah arah produk sepihak.** Jika ada keputusan yang
    bertentangan, jelaskan konflik dan minta persetujuan.
4.  **Utamakan alur lengkap.** Fitur kecil yang selesai dan terhubung
    lebih bernilai daripada banyak menu yang belum berfungsi.
5.  **Jangan membuat tombol palsu.** Setiap kontrol yang tampil harus
    memiliki fungsi nyata atau diberi status belum tersedia.
6.  **Jangan mengarang data.** Gunakan placeholder untuk data yang belum
    diberikan.
7.  **Bedakan fakta, dugaan, dan rekomendasi.** Tandai bagian yang belum
    dipastikan.
8.  **Jangan mengarang hasil statistik atau referensi.** Angka harus
    berasal dari mesin analisis/data; referensi harus dapat
    diverifikasi.
9.  **Jangan menghapus atau menimpa data tanpa persetujuan.**
10. **Jaga data mentah.** Semua proses pembersihan harus dapat
    ditelusuri dan dibatalkan bila memungkinkan.
11. **Jangan mengklaim instrumen valid otomatis.** Validitas dan
    reliabilitas membutuhkan prosedur dan bukti yang sesuai.
12. **Mobile-first selalu.** Setiap halaman dan alur harus diuji pada
    layar HP.
13. **Jaga konsistensi bahasa.** Gunakan istilah sederhana yang sudah
    ditetapkan.
14. **Jangan menampilkan fitur yang belum tersedia seolah-olah aktif.**
15. **Jangan memperluas scope tanpa alasan.** Selesaikan prioritas yang
    sedang dikerjakan terlebih dahulu.
16. **Sebelum mengubah kode yang sudah ada,** pahami struktur,
    dependensi, dan perilaku yang sudah berjalan.
17. **Lakukan perubahan terukur.** Hindari menulis ulang seluruh
    aplikasi jika perubahan kecil sudah cukup.
18. **Setelah implementasi,** laporkan file yang diubah, fitur yang
    selesai, yang belum selesai, asumsi, dan langkah pengujian.
19. **Jangan menyatakan berhasil sebelum diuji.** Bedakan implementasi,
    pemeriksaan kode, dan pengujian nyata.
20. **Jika informasi tidak cukup,** ajukan satu pertanyaan paling
    penting atau gunakan placeholder yang jelas.

### Format laporan kerja AI

Setiap tugas pengembangan sebaiknya diakhiri dengan: - Tujuan yang
dikerjakan. - File yang dibuat/diubah. - Fitur yang sudah berfungsi. -
Fitur yang belum berfungsi. - Asumsi atau keputusan yang dibuat. -
Risiko atau dampak pada bagian lain. - Cara menguji hasil. - Hal yang
membutuhkan persetujuan pengguna.

------------------------------------------------------------------------

## 17. Peta Tahapan Pengembangan

### Tahap 0 --- Fondasi

-   Finalisasi nama dan identitas.
-   Design system.
-   Struktur navigasi.
-   Login dan ruang proyek.
-   Database, keamanan, dan penyimpanan.
-   Fondasi PWA dan offline.

### Tahap 1 --- Alur inti V1

-   Buat proyek.
-   AI perancang penelitian.
-   Variabel dan indikator.
-   Editor pertanyaan.
-   Pratinjau dan publikasi.
-   Halaman pengisi.
-   Pengumpulan jawaban.
-   Ekspor data.
-   Pemeriksaan data dasar.
-   Statistik dasar terpilih.
-   Interpretasi AI.
-   Laporan dan ekspor.

### Tahap 2 --- Penguatan

-   Kolaborasi dan persetujuan.
-   Analisis inferensial lebih luas.
-   Template lintas bidang.
-   Peningkatan offline dan sinkronisasi.
-   Pengelolaan enumerator.
-   Analisis kualitatif dasar.

### Tahap 3 --- Ekosistem

-   SEM/PLS-SEM dan metode lanjutan.
-   Mixed methods.
-   Integrasi WhatsApp resmi.
-   White-label kampus/lembaga.
-   API dan integrasi eksternal.
-   Perpustakaan instrumen dan komunitas.
-   Benchmark dan penelitian longitudinal.

Tahapan ini adalah arah, bukan janji jadwal. Prioritas dapat berubah
berdasarkan uji pengguna, biaya, dan kemampuan teknis.

------------------------------------------------------------------------

## 18. Hal yang Belum Diputuskan

Jangan menganggap hal berikut sudah final: - Nama merek final dan
domain. - Logo dan identitas visual final. - Harga dan batas paket. -
Penyedia/model AI. - Daftar final metode statistik V1. - Kebijakan
penyimpanan dan retensi yang rinci. - Bentuk integrasi WhatsApp. -
Detail izin instrumen dan alur persetujuan etik. - Skema database dan
pilihan library teknis final.

Keputusan tersebut harus dibuat berdasarkan kebutuhan pengguna,
pengujian, biaya, dan pertimbangan keamanan.

------------------------------------------------------------------------

## 19. Instruksi Konteks untuk AI Berikutnya

Saat menerima dokumen ini sebagai sumber, lakukan hal berikut:

1.  Pahami Survei App sebagai platform kerja penelitian dan survei
    terpadu, bukan sekadar pembuat formulir.
2.  Jadikan seluruh bagian blueprint sebagai konteks dasar.
3.  Pertahankan prinsip **"Simple tampilan, powerful di dalamnya."**
4.  Utamakan pengguna mahasiswa S1--S3 untuk validasi awal, tetapi
    jangan membatasi arsitektur pada dunia akademik.
5.  Prioritaskan alur V1 yang lengkap dari ide sampai laporan.
6.  Gunakan bahasa Indonesia sederhana pada UI.
7.  Rancang mobile-first, dengan navigasi bawah dan burger menu untuk
    fitur lengkap.
8.  Pisahkan navigasi global aplikasi dari navigasi di dalam proyek.
9.  Pertimbangkan dukungan online/offline sejak awal.
10. Jaga akurasi data, statistik, sumber, privasi, dan persetujuan
    pengguna.
11. Jangan menganggap rekomendasi teknis sebagai keputusan final jika
    belum disetujui.
12. Jika diminta membuat desain atau kode, hasilkan sesuatu yang konkret
    dan dapat ditindaklanjuti. Jelaskan asumsi dan bagian yang belum
    selesai.

**Prinsip penutup:** Survei App harus terasa mudah bagi pemula, tetapi
tetap dapat diandalkan oleh pengguna yang membutuhkan proses penelitian
serius.
