# Survei App --- Konsep Fitur, Layout, dan Rencana Eksekusi

> Dokumen kerja untuk melanjutkan pengembangan Survei App saat kembali
> menggunakan komputer.\
> Status: **konsep dan keputusan produk** --- belum menjadi instruksi
> untuk langsung mengubah kode.

## 1. Arah Produk

Survei App adalah platform untuk membantu pengguna merencanakan
penelitian/survei, menyusun kuesioner, mengumpulkan jawaban, mengolah
data, menganalisis temuan, dan menyusun laporan.

Platform dikembangkan untuk tiga konteks penggunaan:

1.  **Akademik** --- mahasiswa, dosen, guru, dan peneliti.
2.  **Bisnis** --- pemilik usaha, perusahaan, dan profesional.
3.  **Organisasi** --- lembaga, instansi, komunitas, dan organisasi.

Prinsip penting:

-   Satu platform dengan alur kerja inti yang sama.
-   Tiga kategori memberi konteks, contoh, panduan, dan template yang
    relevan.
-   Kategori bukan tiga aplikasi terpisah.
-   Riset merupakan kegiatan lintas kategori, bukan kategori pengguna
    tersendiri.
-   Pendidikan masuk dalam kategori **Akademik**, bukan tab tersendiri.
-   Bahasa antarmuka harus mudah dipahami. Istilah teknis boleh
    digunakan, tetapi perlu dijelaskan dengan bahasa sederhana.

## 2. Prinsip Desain dan Pengalaman Pengguna

-   **Mobile first:** nyaman digunakan dari layar ponsel.
-   Ringkas, rapi, dan mudah dibaca.
-   Terlihat profesional/premium, tetapi tidak kaku.
-   Hindari judul yang terlalu besar, area pembuka yang terlalu tinggi,
    dan blok warna hijau yang terlalu dominan.
-   Gunakan warna hijau sebagai identitas/aksen dengan bidang latar yang
    lembut.
-   Hindari menambah item baru pada bottom navigation karena lima item
    yang ada sudah cukup padat.
-   Jangan menampilkan terlalu banyak ikon informasi atau tombol yang
    saling bersaing.
-   Pengguna harus bisa langsung memahami: sedang berada di bagian apa,
    apa manfaatnya, dan langkah berikutnya.

## 3. Navigasi Utama

### 3.1 Bottom Navigation yang Dipertahankan

Lima item yang sudah ada:

1.  Beranda
2.  Proyek
3.  Buat
4.  AI
5.  Akun

**Keputusan:** tidak menambah item keenam pada bottom navigation.

### 3.2 Burger Menu / Sidebar

Burger menu tetap menjadi tempat untuk fitur tambahan, pengaturan, dan
pusat panduan.

Tambahkan **Panduan & Edukasi** pada posisi paling atas burger menu agar
mudah ditemukan.

Susunan awal yang disepakati:

-   Panduan & Edukasi
-   Kelompok menu fitur yang sudah ada
-   Pengaturan

Penempatan detail kelompok menu dapat disesuaikan dengan struktur
sidebar yang sekarang. Jangan merombak seluruh navigasi sebelum
memeriksa implementasi yang sudah berjalan.

## 4. Beranda --- Empat Kartu Utama

Empat kartu utama tetap menjadi pintu masuk pekerjaan inti.

### 4.1 Buat Kuesioner

-   Teks kartu: **Susun pertanyaan penelitianmu.**
-   Penjelasan: Dari variabel penelitian jadi pertanyaan yang terarah.
    Susun kuesioner skripsi, tesis, atau disertasimu langkah demi
    langkah.
-   Alur: **Judul → Pertanyaan → Pratinjau**

### 4.2 Sebarkan Survei

-   Teks kartu: **Bagikan tautan, kumpulkan jawaban.**
-   Penjelasan: Satu tautan untuk menjangkau respondenmu. Bagikan survei
    dan pantau jawaban yang masuk di satu tempat.
-   Alur: **Pilih survei → Salin tautan → Pantau jawaban**

### 4.3 Olah Data

-   Teks kartu: **Periksa dan analisis jawaban.**
-   Penjelasan: Jawaban sudah terkumpul, saatnya mencari maknanya.
    Periksa data, jalankan analisis, lalu lihat temuanmu.
-   Alur: **Periksa → Analisis → Lihat temuan**

### 4.4 Buat Laporan

-   Teks kartu: **Ubah hasil jadi laporan.**
-   Penjelasan: Rangkai tabel, grafik, dan penjelasan menjadi laporan
    yang runtut. Hasilnya siap kamu periksa bersama dosen pembimbing.
-   Alur: **Pilih hasil → Susun → Unduh**

### 4.5 Perilaku Kartu

-   Seluruh area kartu dapat diketuk.
-   Ketukan pada kartu langsung membuka halaman kerja terkait.
-   Jangan menambahkan ikon informasi (ⓘ) pada kartu utama.
-   Kartu sebaiknya memiliki latar hijau muda, ikon satu warna, judul
    ringkas, dan penjelasan maksimal sekitar dua baris.
-   Halaman kerja menampilkan pengantar singkat dan area kerja.

## 5. Pola Bantuan Kontekstual

Terapkan prinsip: **masuk untuk bekerja, cari bantuan untuk belajar.**

-   Pengguna mengetuk kartu/menu untuk masuk ke fitur.
-   Di halaman kerja, tampilkan ikon kecil **ⓘ** di dekat judul/header
    fitur.
-   Ketika diketuk, tampilkan bantuan singkat berupa modal atau panel.
-   Isi bantuan: fungsi fitur, kapan digunakan, dan langkah awal.
-   Jika penjelasan panjang, sediakan tautan **Baca panduan lengkap**
    yang membuka halaman panduan tersendiri.
-   Jangan memenuhi semua kartu dan menu dengan ikon informasi.

## 6. Halaman Baru: Panduan & Edukasi

### 6.1 Tujuan

Panduan & Edukasi bukan sekadar daftar petunjuk penggunaan aplikasi.
Halaman ini menjadi ruang belajar yang membantu pengguna memahami
survei/riset sekaligus menerapkannya di dalam Survei App.

Model yang digunakan: **Belajar sambil Mengerjakan (Learn while
Doing).**

Pengguna dapat belajar konsep, melihat contoh, memahami istilah, lalu
langsung menuju fitur yang relevan.

### 6.2 Judul dan Pengantar

**Judul halaman:** Panduan & Edukasi

**Teks pengantar:**

> Pelajari cara menyusun, melakukan, dan menganalisis survei untuk
> berbagai kebutuhan. Temukan panduan, metode, contoh, dan template yang
> bisa kamu terapkan.

### 6.3 Susunan Layout Halaman

Urutan elemen yang direkomendasikan:

1.  **Header halaman**
    -   Judul: Panduan & Edukasi
    -   Deskripsi singkat satu atau dua baris.
2.  **Kolom pencarian**
    -   Placeholder: `Cari panduan, istilah, atau contoh survei...`
    -   Pencarian dapat mencakup judul panduan, istilah, metode, dan
        template.
3.  **Bagian Dasar-Dasar Survei**
    -   Diletakkan sebelum tab kategori.
    -   Materi umum yang berlaku untuk semua pengguna.
    -   Dapat berupa kartu/topik ringkas yang membuka artikel.
4.  **Tab kategori**
    -   Akademik
    -   Bisnis
    -   Organisasi
5.  **Konten kategori aktif**
    -   Panduan dan Alur
    -   Contoh dan Template
    -   Pengetahuan dan Istilah
6.  **Ajakan menuju fitur**
    -   Setiap panduan yang relevan memiliki tombol/tautan menuju fitur
        kerja terkait, misalnya `Mulai Buat Kuesioner`.

### 6.4 Tab Kategori

Hanya ada tiga tab:

#### Akademik

Untuk mahasiswa, dosen, guru, dan peneliti.

Contoh topik yang dapat dikembangkan: - Menentukan topik dan masalah
penelitian. - Menyusun rumusan masalah dan tujuan penelitian. - Mengenal
variabel dan indikator. - Memahami pendekatan dan metode penelitian. -
Menentukan populasi dan sampel. - Menyusun kisi-kisi dan butir
kuesioner. - Memahami validitas dan reliabilitas. - Membaca hasil
analisis untuk kebutuhan karya ilmiah. - Contoh kuesioner skripsi,
tesis, disertasi, dan penelitian pendidikan.

#### Bisnis

Untuk pemilik usaha, perusahaan, dan profesional.

Contoh topik yang dapat dikembangkan: - Mengukur kepuasan pelanggan. -
Mengetahui kebutuhan dan kebiasaan calon pelanggan. - Riset pasar
sederhana. - Menguji minat terhadap produk atau layanan baru. -
Mengumpulkan masukan pelanggan. - Mengevaluasi kualitas layanan. -
Mengukur pengalaman pelanggan. - Contoh survei pelanggan, produk, harga,
dan layanan.

#### Organisasi

Untuk lembaga, instansi, komunitas, dan organisasi.

Contoh topik yang dapat dikembangkan: - Survei kepuasan anggota atau
penerima layanan. - Evaluasi program dan kegiatan. - Pemetaan kebutuhan
masyarakat/anggota. - Survei kepuasan publik. - Evaluasi pelatihan atau
acara. - Mengukur partisipasi dan keterlibatan anggota. - Contoh survei
program, kegiatan, layanan, dan kebutuhan komunitas.

**Catatan:** daftar topik di atas adalah rancangan awal isi konten,
bukan daftar fitur yang harus langsung dibangun seluruhnya.

### 6.5 Tiga Jenis Konten di Setiap Kategori

Gunakan pola yang konsisten agar pengguna mudah mengenali isi halaman.

**A. Panduan dan Alur** - Petunjuk langkah demi langkah. - Menjelaskan
urutan kerja dari awal sampai selesai. - Menggunakan contoh yang dekat
dengan konteks kategori.

**B. Contoh dan Template** - Contoh kuesioner. - Contoh pertanyaan. -
Template survei siap disesuaikan. - Contoh instrumen atau format yang
relevan. - Jelaskan bagian yang perlu diubah sesuai kebutuhan pengguna.

**C. Pengetahuan dan Istilah** - Penjelasan konsep dan istilah. -
Gunakan bahasa sederhana. - Berikan contoh singkat. - Tautkan ke istilah
terkait dan fitur aplikasi yang relevan.

### 6.6 Dasar-Dasar Survei

Bagian ini bersifat umum dan dapat diakses dari semua kategori.

Contoh materi awal: - Apa itu survei dan kapan digunakan? - Perbedaan
survei, kuesioner, dan penelitian. - Mengenali tujuan survei. -
Menentukan siapa yang akan dimintai jawaban. - Membuat pertanyaan yang
jelas dan tidak menggiring. - Mengenal jenis pertanyaan. - Memahami data
dan jawaban responden. - Menjaga privasi responden.

Materi dapat dikembangkan bertahap. Tidak perlu menulis seluruh artikel
sebelum halaman Panduan & Edukasi mulai dibuat.

### 6.7 Glosarium / Kamus Istilah

-   Glosarium menjadi bagian dari Pengetahuan dan Istilah.
-   Istilah tidak hanya diberi definisi singkat.
-   Sertakan contoh sederhana dan konteks penggunaannya.
-   Hubungkan istilah dengan istilah terkait.
-   Hubungkan istilah dengan fitur aplikasi yang dapat digunakan.
-   Pencarian global halaman panduan sebaiknya dapat menemukan istilah.

## 7. Pola Artikel / Detail Panduan

Setiap artikel atau panduan sebaiknya memakai susunan yang konsisten:

1.  Judul yang menjelaskan topik.
2.  Ringkasan: apa yang akan dipelajari.
3.  Kapan pengetahuan/langkah ini diperlukan.
4.  Penjelasan inti dengan bahasa sederhana.
5.  Langkah-langkah atau contoh penerapan.
6.  Kesalahan umum atau hal yang perlu diperhatikan, jika relevan.
7.  Istilah terkait.
8.  Fitur Survei App yang berhubungan.
9.  Tombol tindakan, misalnya **Mulai Buat Kuesioner** atau **Buka Olah
    Data**.

Panduan singkat boleh tampil sebagai modal bantuan. Materi panjang harus
dibuka sebagai halaman artikel tersendiri agar nyaman dibaca.

## 8. Burger Menu yang Sudah Ada

Dokumen dasar sebelumnya mencatat 30 item dalam 9 kelompok. Daftar ini
menjadi inventaris awal yang perlu dipertahankan dan diperiksa saat
implementasi.

### Penelitian

-   Rencana Penelitian
-   Variabel & Indikator
-   Metode Penelitian

### Survei

-   Buat Kuesioner
-   Editor Pertanyaan
-   Perpustakaan Instrumen

### Pengumpulan Data

-   Sebarkan Survei
-   Pengisi Survei
-   Monitoring
-   Enumerator

### Pengolahan Data

-   Periksa Jawaban
-   Data Mentah
-   Data Bersih

### Analisis

-   Statistik
-   Uji Validitas
-   Uji Reliabilitas
-   Analisis Lanjutan

### Laporan

-   Grafik dan Tabel
-   Interpretasi
-   Buat Laporan

### AI Assistant

-   Asisten Penelitian
-   Pemeriksa Pertanyaan
-   Bantuan Analisis

### Kolaborasi

-   Tim Penelitian
-   Dosen Pembimbing
-   Berbagi Proyek

### Pengaturan

-   Profil
-   Penyimpanan
-   Sinkronisasi
-   Privasi

**Catatan pemeriksaan:** dokumen dasar menyebut jumlah 30 item dalam 9
kelompok. Saat membuka kode, cocokkan jumlah dan nama menu dengan
implementasi aktual. Jangan menghapus atau mengganti item hanya karena
dokumen ini disusun.

## 9. Perilaku Menu dan Modal yang Sudah Dirancang

Pada rancangan awal:

-   Item burger menu menampilkan modal berisi penjelasan.
-   Modal memiliki tombol **Tutup** dan tombol **Buka** yang pada
    rancangan awal ditampilkan bergembok.
-   Ketukan tombol bergembok menampilkan pesan **Hubungi pengembang**.
-   Tiga item merupakan pengecualian: **Buat Kuesioner**, **Sebarkan
    Survei**, dan **Buat Laporan** langsung membuka halaman kerja yang
    sama dengan kartu Beranda.
-   Narasi pengantar pada halaman kerja tampil langsung, tanpa label
    "Deskripsi".

**Untuk tahap eksekusi:** periksa perilaku yang saat ini sudah aktif di
aplikasi. Jangan mengubah mekanisme akses/fitur terkunci tanpa keputusan
terpisah.

## 10. Arsitektur Pengalaman yang Disarankan

Gambaran hubungan antarbagiannya:

-   **Beranda** = pintu masuk ke empat pekerjaan inti.
-   **Proyek** = tempat pengguna menemukan dan melanjutkan
    pekerjaan/proyek surveinya.
-   **Buat** = jalur cepat untuk memulai pekerjaan baru sesuai alur
    aplikasi yang sudah ada.
-   **AI** = akses ke bantuan AI, tetapi kemampuan AI juga dapat hadir
    secara kontekstual di tahap kerja.
-   **Akun** = profil dan pengaturan akun.
-   **Burger menu** = akses ke Panduan & Edukasi serta kumpulan fitur
    pendukung.
-   **Panduan & Edukasi** = tempat belajar konsep, metode, contoh,
    template, dan istilah.
-   **Halaman kerja** = tempat pengguna melakukan tugas, dengan bantuan
    kontekstual melalui ikon ⓘ.

Prinsip sistem: satu proyek survei idealnya menjadi wadah yang
menghubungkan rencana, variabel, kuesioner, tautan survei, jawaban,
analisis, dan laporan. Ini adalah arah arsitektur konseptual; detail
struktur data perlu diperiksa terhadap kode dan database yang sudah ada
sebelum diimplementasikan.

## 11. Prioritas Implementasi Bertahap

### Tahap 1 --- Pemeriksaan Aplikasi Saat Ini

-   Buka repository dan struktur file.
-   Jalankan aplikasi lokal/preview.
-   Periksa Beranda, bottom navigation, burger menu, modal, dan halaman
    kerja.
-   Catat komponen yang sudah ada dan jangan membuat duplikasi.
-   Cocokkan daftar menu dengan dokumen dasar.

### Tahap 2 --- Penyempurnaan Navigasi dan Kartu

-   Pastikan seluruh area empat kartu dapat diketuk.
-   Pastikan setiap kartu menuju halaman kerja yang tepat.
-   Hilangkan ikon informasi dari kartu utama jika masih ada.
-   Pastikan lima item bottom navigation tetap dipertahankan.
-   Periksa tampilan pada lebar layar ponsel.

### Tahap 3 --- Bantuan Kontekstual

-   Tambahkan ikon ⓘ pada header halaman kerja.
-   Buat modal bantuan singkat yang konsisten.
-   Siapkan pola tautan menuju panduan lengkap.
-   Terapkan pada satu fitur terlebih dahulu sebagai contoh sebelum
    diperluas.

### Tahap 4 --- Halaman Panduan & Edukasi

-   Tambahkan item di posisi teratas burger menu.
-   Buat halaman khusus, bukan item bottom navigation.
-   Susun header dan pengantar.
-   Tambahkan kolom pencarian.
-   Tambahkan bagian Dasar-Dasar Survei.
-   Buat tiga tab: Akademik, Bisnis, Organisasi.
-   Buat tiga kelompok konten pada setiap kategori.
-   Pastikan tampilan tab nyaman di ponsel.

### Tahap 5 --- Konten Awal dan Penghubung ke Fitur

-   Isi beberapa materi prioritas terlebih dahulu.
-   Buat satu atau dua contoh/template untuk tiap kategori.
-   Buat beberapa entri glosarium dasar.
-   Tambahkan tautan dari artikel ke fitur kerja yang relevan.
-   Jangan menunggu semua konten lengkap untuk menguji layout.

### Tahap 6 --- Pengujian

-   Uji navigasi dari Beranda ke halaman kerja.
-   Uji tombol kembali dan perpindahan halaman.
-   Uji modal bantuan dan tautan panduan.
-   Uji pencarian dan tab kategori.
-   Uji tampilan di ponsel dan desktop.
-   Pastikan tidak ada perubahan yang merusak fitur lama.

## 12. Hal yang Tidak Boleh Dilakukan Tanpa Persetujuan

-   Jangan menambah item keenam pada bottom navigation.
-   Jangan membuat tab kategori keempat bernama Riset.
-   Jangan membuat Pendidikan sebagai tab terpisah.
-   Jangan memecah aplikasi menjadi tiga aplikasi berbeda.
-   Jangan menaruh ikon informasi pada setiap kartu utama.
-   Jangan melakukan perombakan besar terhadap struktur aplikasi sebelum
    memeriksa kode yang berjalan.
-   Jangan menghapus fitur/menu lama tanpa pembahasan.
-   Jangan mengisi konten dengan istilah teknis tanpa penjelasan
    sederhana.
-   Jangan mengubah desain menjadi terlalu besar, terlalu kosong, atau
    dipenuhi blok warna yang berat.

## 13. Keputusan yang Sudah Disepakati

  -----------------------------------------------------------------------
  Topik                               Keputusan
  ----------------------------------- -----------------------------------
  Nama produk                         Survei App

  Konteks pengguna                    Akademik, Bisnis, Organisasi

  Pendidikan                          Menjadi bagian dari Akademik

  Riset                               Aktivitas lintas kategori, bukan
                                      tab tersendiri

  Bottom navigation                   Tetap lima item: Beranda, Proyek,
                                      Buat, AI, Akun

  Panduan & Edukasi                   Halaman khusus, item teratas burger
                                      menu

  Dasar-Dasar Survei                  Bagian umum sebelum tab kategori

  Tab kategori                        Akademik \| Bisnis \| Organisasi

  Isi kategori                        Panduan dan Alur; Contoh dan
                                      Template; Pengetahuan dan Istilah

  Kartu utama                         Seluruh area dapat diketuk untuk
                                      masuk ke halaman kerja

  Ikon informasi                      Diletakkan di header halaman kerja,
                                      bukan pada kartu utama

  Bantuan singkat                     Modal/panel kontekstual

  Panduan panjang                     Halaman artikel tersendiri

  Hubungan edukasi dan aplikasi       Artikel mengarahkan pengguna ke
                                      fitur kerja yang relevan

  Tahap saat ini                      Diskusi konsep dan persiapan
                                      eksekusi; belum meminta coding
  -----------------------------------------------------------------------

## 14. Agenda Saat Kembali ke Komputer

Urutan kerja yang disarankan:

1.  Buka repository Survei App dan periksa file utama.
2.  Jalankan versi lokal/preview untuk melihat kondisi terkini.
3.  Cocokkan implementasi dengan dokumen konsep ini.
4.  Buat daftar perubahan kecil yang diperlukan.
5.  Mulai dari navigasi Panduan & Edukasi dan layout halamannya.
6.  Setelah layout disetujui, isi konten awal dan hubungkan ke fitur.
7.  Uji seluruh alur sebelum perubahan dipublikasikan.

**Pegangan utama:** rapikan dan kembangkan aplikasi yang sudah ada
secara bertahap. Dokumen ini menjadi acuan bersama agar diskusi dan
keputusan tidak perlu diulang dari awal.
