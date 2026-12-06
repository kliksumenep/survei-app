# SURVEI APP

## Dokumen Lanjutan: Konsep Prototype, Alur Pengguna, Dashboard, dan Rencana Eksekusi

**Status:** Dokumen kerja / acuan prototype\
**Tanggal pembaruan:** 6 Desember 2026\
**Tahap:** Perancangan tampilan dan alur (prototype), belum implementasi
mesin produksi

------------------------------------------------------------------------

## 1. Hubungan dengan Dokumen Sebelumnya

Dokumen ini merupakan **lanjutan** dari dokumen:

`Survei App – Deskripsi Kartu dan Menu.md`

Dokumen sebelumnya menjadi acuan untuk struktur awal Beranda, empat
kartu utama, menu samping, dan pola interaksi fitur.

Dokumen ini **tidak menggantikan** dokumen sebelumnya. Simpan keduanya
dalam folder/direktori dokumentasi Survei App.

Fokus dokumen lanjutan ini adalah memperluas rancangan dari halaman
Beranda menjadi alur lengkap pembuatan dan pengelolaan proyek survei,
termasuk Panduan & Edukasi, dua cara memulai survei, workspace proyek,
landing page publik, dashboard pemilik, analisis, dan laporan.

> Jika ada perbedaan antara mockup awal dan keputusan terbaru di dokumen
> ini, gunakan keputusan terbaru di dokumen ini sebagai acuan untuk
> tahap prototype berikutnya.

------------------------------------------------------------------------

## 2. Arah Produk yang Disepakati

Survei App dirancang sebagai platform untuk membantu pengguna:

1.  Memahami kebutuhan dan tujuan survei.
2.  Merencanakan survei.
3.  Membuat atau memasukkan kuesioner.
4.  Menyiapkan halaman publik untuk responden.
5.  Menerbitkan dan membagikan tautan survei.
6.  Memantau jawaban yang masuk.
7.  Mengolah dan menganalisis data.
8.  Menyusun laporan hasil survei.

Survei App bukan hanya alat pembuat formulir. Produk ini menjadi ruang
kerja untuk mengelola perjalanan satu proyek survei dari persiapan
sampai laporan.

### Prinsip produk

-   Mobile-first, ringkas, rapi, dan mudah dipahami.
-   Bahasa Indonesia sederhana; istilah teknis dijelaskan.
-   Satu proyek survei memiliki identitas, pengaturan, tautan publik,
    dashboard pengelola, dan kumpulan jawaban sendiri.
-   Pengguna boleh memulai dari awal atau membawa kuesioner yang sudah
    tersedia.
-   Pengguna tetap memeriksa dan menyetujui hasil bantuan AI.
-   Halaman responden dan halaman pengelola harus memiliki pengalaman
    yang berbeda.
-   Prototype harus dapat dinavigasi dan memperlihatkan gambaran fitur
    lengkap, tetapi belum membutuhkan mesin produksi.

------------------------------------------------------------------------

## 3. Kategori Penggunaan

Tiga kategori utama yang digunakan di seluruh aplikasi dan Panduan &
Edukasi:

### 3.1 Akademik

Untuk mahasiswa, dosen, guru, peneliti, sekolah, dan perguruan tinggi.

Contoh kebutuhan: - Skripsi, tesis, dan disertasi. - Penelitian
pendidikan. - Penelitian akademik dan sosial. - Pengembangan serta
pengujian instrumen. - Evaluasi pembelajaran.

### 3.2 Bisnis

Untuk UMKM, perusahaan, pelaku usaha, dan profesional.

Contoh kebutuhan: - Riset pasar. - Kepuasan pelanggan. - Evaluasi produk
dan layanan. - Preferensi konsumen. - Umpan balik pelanggan.

### 3.3 Organisasi

Nama tab cukup **Organisasi** agar pendek dan mudah dibaca. Penjelasan
kategori mencakup lembaga dan organisasi dalam berbagai bentuk.

Termasuk: - Lembaga pemerintah dan swasta. - LSM. - Organisasi
masyarakat. - Organisasi keagamaan. - Organisasi profesi. - Partai
politik. - Komunitas dan institusi lainnya.

Contoh kebutuhan: - Survei anggota. - Opini publik. - Kepuasan
layanan. - Evaluasi program. - Pemetaan kebutuhan masyarakat. - Evaluasi
kegiatan organisasi.

Kategori merupakan konteks untuk menampilkan contoh, template, istilah,
dan panduan yang relevan. Mesin survei tetap satu dan dapat digunakan
lintas kategori.

------------------------------------------------------------------------

## 4. Navigasi Utama dan Mode Fokus

Navbar bawah yang sudah ada tetap dipertahankan dengan lima item:

1.  Beranda
2.  Proyek
3.  Buat
4.  AI
5.  Akun

Jangan menambahkan item baru ke navbar bawah karena lima item sudah
cukup padat.

### 4.1 Mode halaman biasa

Navbar bawah tampil pada halaman utama seperti Beranda, Proyek, dan
Akun.

### 4.2 Mode Fokus

Navbar bawah disembunyikan ketika pengguna masuk ke halaman kerja atau
halaman khusus, misalnya: - Panduan & Edukasi. - Buat Survei. -
Pengaturan proyek. - Workspace proyek. - Kuesioner. - Pengaturan landing
page. - Analisis dan laporan.

Pada bagian atas halaman Mode Fokus: - Tampilkan panah kembali di
kiri. - Tampilkan judul halaman. - Tidak perlu tombol kembali dan tombol
tutup sekaligus. - Tombol kembali membawa pengguna ke halaman sebelumnya
atau Beranda jika halaman dibuka langsung. - Perpindahan halaman tidak
boleh menghilangkan isian atau pekerjaan yang sudah dilakukan.

Prinsip: **masuk untuk bekerja, kembali untuk keluar dari pekerjaan.**

------------------------------------------------------------------------

## 5. Panduan & Edukasi

Panduan & Edukasi ditempatkan di bagian atas menu samping/burger, bukan
sebagai item navbar bawah.

### 5.1 Judul dan pengantar

Judul yang disarankan:

**Belajar Survei, dari Dasar hingga Laporan**

Deskripsi:

"Kenali apa itu survei, manfaatnya, cara menyusun kuesioner,
mengumpulkan data, mengolah hasil, hingga membuat laporan."

Tidak perlu ilustrasi besar di area pembuka. Utamakan judul, deskripsi,
dan hierarki teks yang nyaman dibaca.

### 5.2 Struktur halaman

Urutan konten: 1. Header dan tombol kembali. 2. Judul dan deskripsi. 3.
Bagian Dasar-Dasar Survei. 4. Tab kategori: Akademik, Bisnis,
Organisasi. 5. Pilihan peran pengguna. 6. Pilihan kebutuhan atau tujuan.
7. Jalur belajar / alur kerja. 8. Panduan Utama berbentuk accordion. 9.
Catatan atau tips singkat.

### 5.3 Dasar-Dasar Survei

Bagian pengantar yang menjelaskan konsep umum: - Apa itu survei. -
Tujuan dan manfaat survei. - Kapan survei diperlukan. - Perbedaan
survei, kuesioner, responden, populasi, dan sampel. - Gambaran umum
perjalanan survei sampai laporan.

### 5.4 Panduan Utama berbentuk accordion

Accordion digunakan agar halaman tetap ringkas. **Hanya satu accordion
boleh terbuka pada satu waktu.** Ketika item lain dibuka, item
sebelumnya otomatis tertutup.

Kerangka materi umum: 1. Mengenal Survei. 2. Menentukan Tujuan dan
Responden. 3. Menyusun Kuesioner. 4. Memilih Alat dan Cara Pengumpulan
Data. 5. Mengolah dan Menganalisis Hasil. 6. Membuat Laporan.

Setiap materi mengikuti pola: - Apa itu? - Mengapa penting? - Apa yang
perlu dilakukan? - Contoh sederhana. - Fitur Survei App yang relevan
untuk praktik.

Isi contoh, istilah, dan penerapan disesuaikan dengan kategori yang
dipilih.

### 5.5 Pemandu jalur pengguna

Panduan bukan sekadar daftar artikel. Pengguna dapat memilih jalur
berdasarkan posisi dan kebutuhannya.

Contoh peran: - Mahasiswa. - Dosen / Peneliti. - Pelaku Bisnis. -
Pengelola Organisasi.

Setelah memilih peran, pengguna memilih kebutuhan, misalnya: - Memulai
penelitian. - Membuat kuesioner. - Menguji instrumen. - Menyebarkan
survei. - Mengolah hasil. - Membuat laporan.

Aplikasi kemudian menampilkan alur garis/tahapan yang saling terhubung.
Setiap tahap berisi: 1. Penjelasan singkat. 2. Apa yang perlu dilakukan.
3. Menu/fitur aplikasi yang perlu dibuka. 4. Tombol untuk membuka fitur
terkait.

Dua cara memakai panduan: - **Belajar dari awal:** mengikuti alur
lengkap. - **Langsung ke kebutuhan:** masuk ke tahap tertentu sesuai
pekerjaan yang sedang dilakukan.

------------------------------------------------------------------------

## 6. Pembuatan Survei: Dua Mode Utama

Halaman **Buat Survei** dibuka dari tombol **Buat** pada navbar bawah.

Ketika halaman terbuka: - Navbar bawah disembunyikan. - Gunakan Mode
Fokus. - Tampilkan tombol kembali dan judul. - Berikan dua pilihan yang
sama-sama jelas.

Judul: **Mulai Survei Baru**

Deskripsi: "Buat kuesioner dan siapkan surveimu untuk dibagikan kepada
responden."

Pertanyaan utama: **Bagaimana kamu ingin memulai?**

### 6.1 Mode A --- Saya sudah punya pertanyaan

Deskripsi: "Masukkan kuesioner yang sudah kamu buat. Tidak perlu
menyusun ulang dari awal."

Kanal input yang direncanakan: - Unggah file. - Salin dan tempel. -
Ketik langsung. - Dari foto/gambar kuesioner.

Prototype menampilkan pilihan kanal dan contoh layar pemeriksaan
pertanyaan. Nantinya pengguna dapat meninjau, mengubah, menambah, atau
menghapus pertanyaan sebelum melanjutkan.

Bantuan AI untuk membaca file/foto dan merapikan pertanyaan merupakan
rencana mesin berikutnya, bukan fungsi yang harus aktif pada prototype.

### 6.2 Mode B --- Mulai dari awal

Deskripsi: "Belum punya pertanyaan? Susun survei secara bertahap sesuai
tujuan dan kebutuhanmu."

Tiga cara memulai: - Ceritakan ide surveimu. - Pilih template. - Dibantu
dengan AI (tampilan prototype; integrasi AI menyusul).

Kategori Akademik, Bisnis, dan Organisasi tidak perlu ditampilkan pada
layar pertama Buat Survei. Kategori ditanyakan pada tahap identitas dan
tujuan survei agar layar pertama tetap sederhana.

### 6.3 Kedua mode berakhir pada workspace yang sama

Perbedaan hanya cara memperoleh atau menyusun pertanyaan. Setelah itu,
kedua jalur menggunakan struktur proyek dan dashboard yang sama.

------------------------------------------------------------------------

## 7. Konfigurasi Awal Proyek Survei

Setelah memilih cara memulai, pengguna masuk ke konfigurasi awal proyek.

Mockup awal menunjukkan tiga kelompok layar:

### 7.1 Identitas dan Tujuan Survei

Konten: - Nama survei. - Kategori: Akademik, Bisnis, Organisasi. -
Tujuan survei. - Deskripsi singkat. - Identitas
penyelenggara/peneliti/lembaga (dapat dilengkapi dalam pengaturan
identitas proyek).

### 7.2 Responden dan Wilayah

Konten: - Sasaran atau karakteristik responden. - Target responden
(rancangan tampilan). - Wilayah survei. - Pilihan provinsi. -
Kabupaten/kota. - Kecamatan. - Desa/kelurahan.

Pemilik proyek memiliki database wilayah nasional dari provinsi hingga
desa/kelurahan. Dalam prototype, tampilkan contoh dropdown bertingkat
untuk menggambarkan interaksi. Integrasi database wilayah sesungguhnya
dilakukan pada tahap mesin.

Pengaturan wilayah harus fleksibel: - Wilayah dapat dibatasi sesuai
kebutuhan. - Tidak semua survei harus meminta alamat sampai desa. -
Pengaturan lokasi dapat dibuat wajib atau opsional. - Data wilayah
responden dapat digunakan untuk analisis sebaran jika memang
dikumpulkan.

### 7.3 Pratinjau dan Publikasi

Tampilkan: - Pratinjau landing page publik. - Contoh tautan survei. -
Status draf/siap dipublikasikan. - Tombol simpan draf. - Tombol
terbitkan (simulasi prototype).

**Penting:** layar pratinjau awal bukan berarti survei langsung
diterbitkan. Sebelum publikasi sesungguhnya, pengguna masih perlu
menyelesaikan workspace: kuesioner, tampilan landing page, dashboard
pengelola, dan pengaturan survei.

------------------------------------------------------------------------

## 8. Dua Pengalaman yang Berbeda

Survei App memiliki dua jenis halaman yang tidak boleh tercampur.

### 8.1 Landing Page Survei --- untuk responden

Halaman publik yang dibuka melalui tautan survei. Tujuannya membuat
responden memahami survei dan mengisi kuesioner dengan nyaman.

Konten yang direncanakan: - Logo dan identitas penyelenggara. - Nama
peneliti/lembaga. - Judul survei. - Deskripsi dan tujuan. - Profil
penyelenggara. - Petunjuk pengisian. - Kuesioner. - Tombol kirim
jawaban. - Pesan setelah pengisian selesai.

Pengaturan landing page: - Logo. - Nama dan profil penyelenggara. -
Judul dan deskripsi. - Tema/warna. - Gambar atau elemen visual jika
diperlukan. - Petunjuk pengisian. - Pesan penutup.

Sediakan template agar pengguna tidak perlu mendesain dari nol.

Contoh format tautan untuk prototype:
`survei-app.vercel.app/s/nama-survei`

Format ini hanya contoh rancangan URL dan belum menjadi ketentuan
implementasi final.

### 8.2 Dashboard Pengelola --- untuk pemilik proyek

Halaman privat untuk pemilik mengelola satu proyek survei.

Untuk tahap awal, cukup **dashboard pemilik tunggal**. Fitur anggota/tim
ditunda.

Dashboard harus berbeda dari landing page responden. Responden hanya
melihat halaman pengisian; pemilik melihat alat pengelolaan dan hasil.

------------------------------------------------------------------------

## 9. Posisi Dashboard dan Akses ke Proyek

Dashboard bukan item baru pada navbar bawah.

Akses dashboard melalui dua jalur:

1.  **Buat → pilih cara memulai → konfigurasi awal → workspace/dashboard
    proyek.**
2.  **Proyek → pilih proyek yang sudah ada → Kelola Proyek.**

Dengan demikian, setiap proyek memiliki dashboard sendiri. Dashboard
adalah pusat kendali proyek, bukan satu dashboard global yang mencampur
semua data.

### 9.1 Ringkasan dashboard proyek

Konten ringkasan: - Nama dan identitas survei. - Nama penyelenggara. -
Status proyek. - Jumlah jawaban masuk. - Target responden. -
Perkembangan pengumpulan. - Cakupan wilayah jika relevan. - Tautan
survei. - Tahapan perjalanan proyek.

Contoh status tahapan: 1. Identitas dan perencanaan. 2. Kuesioner dan
landing page. 3. Publikasi tautan. 4. Pengumpulan jawaban. 5. Analisis
dan laporan.

Status contoh pada prototype harus diberi konteks sebagai data simulasi,
bukan data nyata.

### 9.2 Menu workspace proyek

Rancangan bagian utama: 1. Ringkasan. 2. Identitas Survei. 3.
Perencanaan. 4. Kuesioner. 5. Tampilan Survei / Landing Page. 6.
Pengaturan Dashboard. 7. Publikasi. 8. Responden. 9. Analisis. 10.
Laporan.

Tidak semua bagian harus tampil sebagai kartu besar. Gunakan navigasi
workspace yang ringkas dan halaman ringkasan sebagai tampilan pertama.

------------------------------------------------------------------------

## 10. Daftar Proyek

Halaman Proyek menampilkan seluruh proyek milik pengguna.

Fitur tampilan: - Semua. - Aktif. - Selesai. - Draf. - Pencarian
proyek. - Kartu/ringkasan proyek. - Status. - Tanggal/periode. - Jumlah
jawaban. - Tombol Kelola Proyek.

Aksi cepat yang dapat dirancang: - Edit kuesioner. - Atur tampilan
landing page. - Lihat dashboard. - Buat laporan.

Untuk prototype, daftar dan status menggunakan data simulasi.

------------------------------------------------------------------------

## 11. Analisis dan Laporan

### 11.1 Analisis

Rancangan tampilan: - Tren jumlah jawaban. - Ringkasan jawaban. - Grafik
dan tabel. - Sebaran responden berdasarkan wilayah. - Perbandingan
berdasarkan kategori responden. - Filter periode dan kelompok responden.

Jika survei menggunakan data lokasi, analisis dapat menampilkan sebaran
provinsi, kabupaten/kota, kecamatan, hingga desa/kelurahan sesuai
tingkat data yang dikumpulkan.

### 11.2 Laporan

Rancangan fitur: - Ringkasan hasil. - Tabel dan grafik. -
Interpretasi/uraian hasil. - Kesimpulan. - Rekomendasi/saran jika
sesuai. - Pratinjau laporan. - Ekspor format yang direncanakan, misalnya
PDF, XLSX, dan gambar grafik.

AI untuk membantu interpretasi data dan penyusunan laporan merupakan
bagian pengembangan mesin berikutnya. Prototype cukup memperlihatkan
alur, tata letak, dan contoh hasil.

------------------------------------------------------------------------

## 12. Prinsip Desain Visual

Arah desain yang telah disepakati: - Mobile-first. - Bersih, modern, dan
terasa profesional. - Dominan putih dengan aksen hijau. - Tidak terlalu
banyak blok hijau besar. - Hindari ilustrasi dekoratif yang terlalu
besar. - Gunakan ikon kecil dan konsisten. - Judul, subjudul, deskripsi,
isi, dan catatan memiliki hierarki ukuran yang jelas. - Jarak
antarelemen cukup, tetapi tidak boros ruang. - Kartu digunakan untuk
mengelompokkan pilihan penting, bukan setiap baris konten. - Mode Fokus
menghilangkan navbar bawah. - Navigasi kembali konsisten di bagian atas.

### Hierarki teks

-   Judul halaman: paling menonjol, tetapi tetap proporsional.
-   Subjudul bagian: lebih kecil dari judul halaman.
-   Deskripsi: ukuran normal dan warna sekunder.
-   Isi/keterangan: ringkas dan mudah dipindai.
-   Catatan: lebih kecil, warna sekunder, dapat memakai latar hijau
    sangat muda.
-   Label/status: kecil dan tidak mendominasi.

------------------------------------------------------------------------

## 13. Batas Pekerjaan Prototype Saat Ini

**Fokus saat ini adalah tampilan, struktur, dan navigasi fitur. Jangan
masuk terlalu jauh ke detail isian nyata atau implementasi mesin.**

Prototype perlu menunjukkan: - Semua halaman utama. - Semua bagian
workspace. - Navigasi antarhalaman. - Interaksi tombol dan kartu. -
Accordion yang berfungsi. - Pilihan kategori. - Contoh dropdown
wilayah. - Pratinjau landing page. - Contoh dashboard. - Contoh grafik
dan laporan. - Keadaan draf, aktif, selesai, dan belum dimulai.

Boleh menggunakan data contoh/simulasi untuk membuat tampilan terasa
nyata.

### Belum dikerjakan pada tahap prototype

-   Database produksi.
-   Integrasi API AI.
-   Pembacaan otomatis dokumen/foto.
-   Mesin pembuatan dan publikasi tautan yang sesungguhnya.
-   Pengumpulan jawaban responden secara nyata.
-   Integrasi database wilayah nasional.
-   Mesin analisis statistik.
-   Ekspor laporan produksi.
-   Sistem anggota/tim dan hak akses lanjutan.

Semua hal tersebut disiapkan setelah struktur halaman dan alur prototype
lengkap serta disepakati.

------------------------------------------------------------------------

## 14. Peta Tahapan Eksekusi Prototype

Urutan kerja yang disarankan:

### Tahap 1 --- Audit aplikasi yang sudah ada

-   Periksa repository dan struktur file.
-   Periksa halaman Beranda dan navbar.
-   Pertahankan bagian yang sudah sesuai.
-   Identifikasi halaman yang perlu ditambah atau diperbaiki.

### Tahap 2 --- Navigasi dan Mode Fokus

-   Terapkan aturan navbar tampil/sembunyi.
-   Pastikan tombol kembali bekerja.
-   Pastikan isian tidak hilang saat berpindah halaman.

### Tahap 3 --- Panduan & Edukasi

-   Halaman utama.
-   Dasar-Dasar Survei.
-   Tab Akademik, Bisnis, Organisasi.
-   Pilihan peran dan kebutuhan.
-   Alur garis/pemandu.
-   Accordion satu-terbuka.
-   Materi contoh.

### Tahap 4 --- Buat Survei

-   Halaman pilihan dua mode.
-   Kanal unggah/salin/ketik/foto.
-   Pemeriksaan pertanyaan.
-   Mulai dari awal: ide/template/AI.
-   Identitas dan tujuan survei.
-   Pengaturan responden dan wilayah.
-   Pratinjau awal.

### Tahap 5 --- Workspace dan Dashboard Proyek

-   Ringkasan.
-   Identitas.
-   Perencanaan.
-   Kuesioner.
-   Landing page.
-   Pengaturan dashboard.
-   Publikasi.
-   Responden.

### Tahap 6 --- Analisis dan Laporan

-   Tampilan ringkasan hasil.
-   Grafik dan tabel.
-   Filter.
-   Sebaran wilayah.
-   Pratinjau laporan.
-   Pilihan ekspor sebagai simulasi.

### Tahap 7 --- Uji prototype

-   Uji seluruh jalur dari Beranda sampai dashboard.
-   Uji kembali dan perpindahan halaman.
-   Uji tampilan pada HP.
-   Periksa konsistensi teks, ikon, jarak, dan hierarki.
-   Pastikan tidak ada tombol utama yang buntu.
-   Catat bagian yang perlu revisi sebelum mesin dibangun.

------------------------------------------------------------------------

## 15. Daftar Keputusan yang Sudah Disepakati

-   [x] Navbar bawah tetap lima item: Beranda, Proyek, Buat, AI, Akun.
-   [x] Panduan & Edukasi berada di menu samping, bukan navbar bawah.
-   [x] Halaman kerja menggunakan Mode Fokus tanpa navbar bawah.
-   [x] Tombol kembali berada di bagian atas.
-   [x] Kategori utama: Akademik, Bisnis, Organisasi.
-   [x] Organisasi mencakup lembaga pemerintah/swasta, LSM, organisasi
    masyarakat, keagamaan, profesi, partai politik, komunitas, dan
    lainnya.
-   [x] Panduan & Edukasi mengajarkan proses survei dari dasar sampai
    laporan.
-   [x] Panduan menggunakan jalur belajar berdasarkan peran dan
    kebutuhan.
-   [x] Accordion hanya mengizinkan satu materi terbuka pada satu waktu.
-   [x] Halaman Buat Survei memiliki dua mode: sudah punya pertanyaan
    dan mulai dari awal.
-   [x] Kategori tidak ditampilkan di layar pertama Buat Survei;
    ditanyakan pada tahap identitas/tujuan.
-   [x] Dua mode pembuatan berakhir pada workspace proyek yang sama.
-   [x] Setiap proyek memiliki dashboard pengelola sendiri.
-   [x] Dashboard pemilik tunggal untuk tahap awal; fitur anggota/tim
    ditunda.
-   [x] Landing page publik dan dashboard pengelola merupakan dua
    pengalaman berbeda.
-   [x] Database wilayah nasional akan menjadi dasar dropdown bertingkat
    dari provinsi sampai desa/kelurahan pada tahap mesin.
-   [x] Prototype dibuat lengkap secara tampilan dan navigasi terlebih
    dahulu.
-   [x] Database, API AI, pengumpulan data nyata, analisis produksi, dan
    mesin laporan dikerjakan setelah prototype disepakati.

------------------------------------------------------------------------

## 16. Catatan untuk Sesi Eksekusi Berikutnya

Saat melanjutkan di depan komputer:

1.  Buka repository Survei App yang saat ini terhubung dengan Vercel.
2.  Buka dokumen awal `Survei App – Deskripsi Kartu dan Menu.md`.
3.  Buka dokumen lanjutan ini sebagai acuan keputusan terbaru.
4.  Audit tampilan dan kode yang sudah ada sebelum mengubah apa pun.
5.  Kerjakan bertahap, satu kelompok halaman pada satu waktu.
6.  Jangan mengganti keseluruhan aplikasi jika cukup menambah atau
    merapikan bagian tertentu.
7.  Prioritaskan prototype mobile-first yang dapat diklik dan
    dinavigasi.
8.  Tunda integrasi mesin sampai seluruh tampilan dan alur utama
    selesai.

**Target sesi berikutnya:** merancang dan membangun layar-layar
workspace proyek setelah pengguna menekan **Kelola Proyek**, dimulai
dari Ringkasan Proyek dan navigasi menu pengelola.

------------------------------------------------------------------------

**Nama file yang disarankan:**

`Survei-App_Lanjutan-Konsep-Prototype-dan-Rencana-Eksekusi.md`

**Pasangan dokumen:** - `Survei App – Deskripsi Kartu dan Menu.md` ---
konsep awal Beranda, kartu, dan menu. -
`Survei-App_Lanjutan-Konsep-Prototype-dan-Rencana-Eksekusi.md` ---
keputusan lanjutan, alur pembuatan survei, dashboard, landing page,
analisis, dan rencana prototype.
