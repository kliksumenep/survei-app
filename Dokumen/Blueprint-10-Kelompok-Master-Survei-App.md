# Blueprint Master Survei App — 10 Kelompok Pengguna Utama

**Versi:** 1.0  
**Tanggal:** 18 Desember 2026  
**Status:** Blueprint perencanaan — belum merupakan katalog master yang sudah terimplementasi

## 1. Tujuan

Menyusun katalog Master Survei berdasarkan 10 kelompok pengguna potensial Survei App. Setiap kelompok akan memiliki template kuesioner yang relevan, dapat dibuka di Builder, disesuaikan, disimpan sebagai project pengguna, diuji melalui preview, dan dipublikasikan sesuai hak akses aplikasi.

Daftar ini merupakan pemetaan target pengguna dan peluang kebutuhan survei, bukan peringkat statistik resmi.

## 2. Prinsip Pengembangan Master

- Master harus berupa contoh kuesioner nyata dan berguna, bukan hanya nama kategori atau kerangka kosong.
- Setiap master memiliki tujuan, sasaran responden, konteks penggunaan, pengantar, persetujuan responden bila diperlukan, pertanyaan, dan struktur hasil.
- Pertanyaan menggunakan tipe yang telah didukung Builder Survei App.
- Master yang telah tersimpan di Supabase dikelola dari katalog; tidak perlu mengetik ulang pertanyaan yang sudah ada.
- Pengguna dapat membuka master, mengadaptasi isinya, menyimpan sebagai project milik sendiri, melakukan preview, lalu menerbitkan survei.
- Perubahan pada master pusat harus melalui proses pengelolaan/review yang sesuai dan tidak boleh merusak project atau survei pengguna.
- Data pribadi responden harus tetap terlindungi; contoh respons pada master menggunakan data simulasi yang jelas diberi label.

## 3. Sepuluh Kelompok Master

### Master 01 — Perguruan Tinggi & Peneliti Akademik
**Pengguna sasaran:** kampus, dosen, mahasiswa S1–S3, peneliti.  
**Kebutuhan survei:** penelitian akademik, skripsi/tesis/disertasi, evaluasi pembelajaran, perilaku dan persepsi responden.  
**Contoh master awal:** Kuesioner Penelitian Akademik Kuantitatif.  
**Komponen penting:** tujuan penelitian, karakteristik responden, konstruk/indikator, skala pengukuran, pertanyaan inti, dan penutup.

### Master 02 — Instansi Pemerintah & Layanan Publik
**Pengguna sasaran:** kementerian, pemerintah daerah, dinas, lembaga pelayanan publik.  
**Kebutuhan survei:** kepuasan masyarakat, evaluasi pelayanan, kebutuhan warga, umpan balik program.  
**Contoh master awal:** Survei Kepuasan Masyarakat terhadap Layanan Publik.  
**Komponen penting:** jenis layanan, kemudahan akses, kejelasan prosedur, kecepatan, kompetensi petugas, sarana, dan saran perbaikan.

### Master 03 — Perusahaan & Dunia Usaha
**Pengguna sasaran:** korporasi, perusahaan, industri, UMKM.  
**Kebutuhan survei:** kepuasan pelanggan, riset pasar, evaluasi produk, pengalaman pelanggan, dan umpan balik layanan.  
**Contoh master awal:** Survei Kepuasan Pelanggan dan Kualitas Layanan.  
**Komponen penting:** profil pelanggan, produk/layanan yang digunakan, kualitas, nilai/manfaat, kepuasan, niat membeli kembali, dan rekomendasi.

### Master 04 — Rumah Sakit, Klinik & Lembaga Kesehatan
**Pengguna sasaran:** rumah sakit, klinik, fasilitas kesehatan, pengelola layanan kesehatan.  
**Kebutuhan survei:** pengalaman dan kepuasan pasien, evaluasi pelayanan, fasilitas, komunikasi, dan proses layanan.  
**Contoh master awal:** Survei Pengalaman dan Kepuasan Pasien.  
**Komponen penting:** jenis layanan, proses pendaftaran, waktu tunggu, komunikasi petugas, kenyamanan, kebersihan, dan penilaian layanan.  
**Catatan:** hindari meminta informasi medis sensitif yang tidak diperlukan untuk tujuan survei.

### Master 05 — SDM & Ketenagakerjaan
**Pengguna sasaran:** HR, perusahaan, pengelola SDM, organisasi ketenagakerjaan.  
**Kebutuhan survei:** kepuasan kerja, keterlibatan karyawan, iklim organisasi, kebutuhan pelatihan, dan evaluasi internal.  
**Contoh master awal:** Survei Kepuasan dan Keterlibatan Karyawan.  
**Komponen penting:** lingkungan kerja, komunikasi, kepemimpinan, dukungan, pengembangan karier, keseimbangan kerja, dan masukan karyawan.  
**Catatan:** jelaskan kerahasiaan dan hindari identifikasi responden yang tidak dibutuhkan.

### Master 06 — Lembaga Riset & Konsultan Survei
**Pengguna sasaran:** lembaga penelitian, konsultan, tim survei, surveyor profesional.  
**Kebutuhan survei:** instrumen riset klien, survei opini, evaluasi program, pengumpulan data lapangan.  
**Contoh master awal:** Template Survei Riset Profesional.  
**Komponen penting:** tujuan dan pertanyaan penelitian, kriteria responden, screening, profil responden, indikator, pertanyaan inti, kontrol kualitas, dan penutup.

### Master 07 — Sekolah & Lembaga Pendidikan
**Pengguna sasaran:** sekolah, pesantren, lembaga pendidikan, pengelola program belajar.  
**Kebutuhan survei:** kepuasan siswa/orang tua, evaluasi pembelajaran, fasilitas, layanan sekolah, dan umpan balik pendidikan.  
**Contoh master awal:** Survei Kepuasan Siswa dan Orang Tua terhadap Layanan Sekolah.  
**Komponen penting:** responden dan relasinya dengan sekolah, pembelajaran, komunikasi, fasilitas, layanan, keamanan/kenyamanan, serta saran.  
**Catatan:** jika responden anak, perhatikan persetujuan dan perlindungan data sesuai konteks.

### Master 08 — Organisasi, Asosiasi & Kelembagaan
**Pengguna sasaran:** asosiasi profesi, organisasi masyarakat, komunitas, lembaga desa, dan organisasi formal.  
**Kebutuhan survei:** kebutuhan anggota, kepuasan layanan organisasi, evaluasi kegiatan, partisipasi, dan prioritas program.  
**Contoh master awal:** Survei Kebutuhan dan Kepuasan Anggota Organisasi.  
**Komponen penting:** profil/jenis anggota, manfaat keanggotaan, komunikasi, kegiatan, layanan, partisipasi, dan prioritas pengembangan.

### Master 09 — LSM, Yayasan & Pemberdayaan Masyarakat
**Pengguna sasaran:** NGO/LSM, yayasan, program sosial, pendamping masyarakat.  
**Kebutuhan survei:** pemetaan kebutuhan, baseline program, evaluasi kegiatan, dampak, dan prioritas pemberdayaan.  
**Contoh master awal:** Survei Pemetaan Kebutuhan dan Potensi Masyarakat.  
**Komponen penting:** kondisi umum, kebutuhan utama, aset/potensi lokal, akses layanan, partisipasi, prioritas, dan usulan program.  
**Catatan:** kumpulkan data sensitif seminimal mungkin dan jelaskan tujuan pengumpulan data.

### Master 10 — Pariwisata, Event & Perhotelan
**Pengguna sasaran:** destinasi wisata, hotel, restoran, event organizer, pengelola acara.  
**Kebutuhan survei:** pengalaman wisatawan, kepuasan tamu, evaluasi event, kualitas layanan, dan niat kunjungan ulang.  
**Contoh master awal:** Survei Pengalaman dan Kepuasan Wisatawan/Peserta.  
**Komponen penting:** tujuan kunjungan, informasi dan akses, fasilitas, pelayanan, atraksi/kegiatan, kebersihan, nilai pengalaman, kepuasan, dan rekomendasi.

## 4. Struktur Standar Setiap Master

Setiap master sebaiknya memiliki:

1. **Metadata master**
   - ID master permanen
   - Nama
   - Kategori
   - Deskripsi singkat
   - Tujuan penggunaan
   - Sasaran responden
   - Tingkat kompleksitas
   - Versi dan status publikasi

2. **Konten survei**
   - Judul dan deskripsi survei
   - Identitas penyelenggara contoh
   - Pengantar responden
   - Pernyataan persetujuan/privasi bila relevan
   - Pertanyaan screening bila diperlukan
   - Pertanyaan profil responden yang relevan
   - Pertanyaan utama sesuai tujuan
   - Pertanyaan terbuka untuk saran/masukan
   - Ucapan terima kasih/halaman selesai

3. **Materi pendukung**
   - Petunjuk adaptasi
   - Catatan penggunaan dan batasan
   - Preview halaman responden
   - Contoh respons simulasi
   - Gambaran rekap dan laporan yang dapat dihasilkan

## 5. Alur Pengelolaan Master

1. Tentukan kebutuhan dan sasaran master.
2. Susun instrumen kuesioner lengkap.
3. Masukkan atau impor ke Builder sesuai skema data yang didukung.
4. Preview seluruh alur responden.
5. Validasi pertanyaan, tipe jawaban, dan kelengkapan.
6. Simpan sebagai master draft.
7. Review oleh pengelola yang berwenang.
8. Publikasikan ke katalog Master Survei.
9. Pengguna membuka master dan mengadaptasinya sebagai project pribadi.
10. Pengguna melakukan preview dan memublikasikan surveinya sendiri sesuai aturan aplikasi.

## 6. Prioritas Pembuatan

Urutan awal yang disarankan:

1. Perguruan Tinggi & Peneliti Akademik
2. Perusahaan & Dunia Usaha
3. Instansi Pemerintah & Layanan Publik
4. SDM & Ketenagakerjaan
5. Lembaga Riset & Konsultan Survei
6. Sekolah & Lembaga Pendidikan
7. Rumah Sakit, Klinik & Lembaga Kesehatan
8. Organisasi, Asosiasi & Kelembagaan
9. LSM, Yayasan & Pemberdayaan Masyarakat
10. Pariwisata, Event & Perhotelan

Urutan ini merupakan rekomendasi kerja awal dan dapat disesuaikan dengan kebutuhan pengguna serta kemudahan validasi.

## 7. Batasan dan Hal yang Belum Diputuskan

- Blueprint ini belum menetapkan jumlah pertanyaan final untuk setiap master.
- Blueprint ini belum berisi JSON yang siap diimpor ke Builder.
- Belum dipastikan semua kategori sudah terhubung ke data Supabase dan workflow Save as Master.
- Bentuk laporan/analisis perlu disesuaikan dengan fitur Survei App yang benar-benar tersedia.
- AI Questionnaire Assistant merupakan rencana pengembangan; jangan menganggapnya sudah aktif.
- Sebelum implementasi, skema JSON harus dicocokkan dengan struktur Builder terkini agar tidak menghasilkan master yang gagal dimuat.

## 8. Hasil Akhir yang Diharapkan

Katalog Master Survei App menyediakan 10 master yang:
- mudah ditemukan berdasarkan kategori,
- memiliki instrumen yang lengkap dan relevan,
- dapat dipreview,
- dapat diadaptasi tanpa mengubah master pusat,
- dapat disimpan sebagai project pengguna,
- mendukung proses publikasi survei,
- dan menjadi fondasi pengembangan asisten AI pembuat kuesioner.

---
**Dokumen ini adalah blueprint perencanaan. Implementasi fitur dan publikasi master dilakukan bertahap setelah validasi struktur Builder dan backend.**
