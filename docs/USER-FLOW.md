# User Flow Survei App

## Status dokumen
- **Status:** Alur berdasarkan implementasi aktual
- **Aturan:** Route dan struktur menu utama tidak boleh diubah

## 1. Alur landing

### Masuk
1. Pengguna membuka `/`.
2. Pengguna melihat hero, aksi membuat kuesioner, dan demo.
3. Pengguna dapat memilih kategori atau membuka panduan.
4. Pengguna memilih salah satu tujuan.

### Arah
- Buat Kuesioner menuju `#/buat`.
- Demo menuju `demo.html`.
- Panduan menuju `#/panduan-edukasi`.
- WhatsApp menuju kontak yang dikonfigurasi.

## 2. Pendaftaran dan akun

1. Pengguna membuka `#/akun`.
2. Pengguna dapat memasukkan email dan kata sandi.
3. Pilihan tersedia untuk masuk, daftar, atau pemulihan kata sandi.
4. Pendaftaran dapat memerlukan pembuatan organisasi sebelum penyimpanan online.
5. Pengguna kembali ke halaman kerja setelah autentikasi berhasil.

Catatan:
- Aplikasi menyimpan session browser sesuai kontrak online.
- Penyimpanan permanen dan publikasi memerlukan login serta organisasi.
- Kegagalan autentikasi harus menjelaskan status dan tindakan berikutnya.

## 3. Membuka atau membuat survei

1. Pengguna membuka `#/buat`.
2. Pengguna dapat mulai sendiri atau memilih template.
3. Draft dapat disimpan secara lokal.
4. Pengguna dapat menyusun judul, pertanyaan, jenis jawaban, dan pengaturan.
5. Pengguna melihat preview.
6. Pengguna menyimpan draft lokal atau menyimpan online jika sudah login.

## 4. Menggunakan template

1. Pengguna membuka `#/contoh-survei`.
2. Pengguna mencari atau memilih kategori.
3. Pengguna melihat preview template.
4. Pengguna memilih “Gunakan Template”.
5. Survei dibuka sebagai salinan yang dapat ditinjau dan diubah.

## 5. Mengelola Survei Saya

1. Pengguna membuka `#/survei-saya`.
2. Tanpa login, pengguna melihat ajakan masuk dan opsi membuat draft lokal.
3. Setelah login, pengguna melihat survei yang dapat diakses sesuai organisasi dan peran.
4. Pengguna membuka workspace proyek.

## 6. Workspace proyek

Urutan informasi yang tersedia:

### Ringkasan
1. Pengguna melihat identitas proyek.
2. Pengguna melihat status dan informasi dasar.
3. Pengguna memilih tab berikutnya.

### Builder
1. Pengguna membuka builder.
2. Pengguna mengubah draft.
3. Perubahan disimpan lokal atau online sesuai status autentikasi.

### Publikasi
1. Pengguna melihat status draft dan versi aktif.
2. Pengguna memeriksa tautan publik.
3. Pengguna menerbitkan survei jika memenuhi izin dan status backend.
4. Sistem memperoleh snapshot atau public slug sesuai kontrak backend.

### Respons
1. Pengguna melihat jumlah respons.
2. Pengguna dapat memfilter respons jika tersedia.
3. Pengguna membuka detail respons.
4. Pengguna dapat mengekspor CSV sesuai implementasi.

### Analisis
1. Pengguna masuk ke tab Analisis.
2. Jika fitur belum tersedia, pengguna melihat status yang jelas.
3. Jika tersedia, pengguna hanya boleh memakai data dan hasil yang dapat diverifikasi.

### Laporan
1. Pengguna masuk ke tab Laporan.
2. Pengguna memilih template atau pengaturan.
3. Pengguna melihat preview.
4. Pengguna mengekspor atau menyimpan laporan sesuai fitur.

## 7. Publikasi dan pembagian

1. Pengguna meninjau survei yang akan diterbitkan.
2. Pengguna memastikan konten telah lengkap.
3. Pengguna menjalankan publikasi.
4. Sistem menyimpan snapshot dan memberi tautan publik.
5. Pengguna menyalin atau membagikan tautan.
6. Pengguna dapat memantau respons di workspace.

Publikasi belum tersedia untuk semua user; perubahan hanya boleh dilakukan sesuai role dan kontrak backend.

## 8. Pengisian survei publik

1. Responden membuka tautan `/s/:slug`.
2. Sistem memuat snapshot publik terbaru atau versi yang ditunjuk.
3. Responden membaca pembuka survei.
4. Responden mengisi pertanyaan.
5. Responden menjawab follow-up WhatsApp hanya jika opsi diaktifkan dengan consent dan validasi.
6. Responden mengirim jawaban.
7. Sistem hanya menampilkan sukses setelah respons diterima.
8. Responden melihat halaman terima kasih sesuai pengaturan survei.

## 9. Pengumpulan respons

1. Sistem menyimpan respons terhadap versi survei yang diterbitkan.
2. Workspace membaca jumlah dan riwayat respons sesuai akses.
3. Pengguna dapat melihat detail berdasarkan snapshot versi.
4. Pengguna dapat memfilter respons.
5. Pengguna dapat mengekspor data jika tersedia.

## 10. Analisis

Alur ideal harus menggunakan alur yang dapat diperiksa:
1. Pilih survei.
2. Pilih rentang atau filter.
3. Tinjau kualitas data.
4. Jalankan ringkasan atau analisis.
5. Tinjau angka dan sumber.
6. Simpan temuan.
7. Gunakan temuan sebagai materi laporan.

Saat ini analisis produksi belum dianggap selesai.

## 11. Laporan

Alur ideal:
1. Pilih survei dan respons.
2. Pilih template laporan.
3. Tinjau cover, ringkasan, tabel, dan grafik.
4. Tambah atau edit narasi yang dapat ditinjau.
5. Pastikan data dan interpretasi berasal dari respons.
6. Preview laporan.
7. Ekspor PDF, Excel, atau CSV sesuai format.

Demo laporan saat ini menggunakan data simulasi. Tidak boleh disajikan sebagai laporan produksi tanpa sumber produksi yang terverifikasi.

### Jalur demo
1. Pengguna memilih skenario demo.
2. Sistem memakai dataset sintetis dan snapshot Master yang dipin.
3. Report Engine demo membentuk model laporan demo.
4. Preview dan ekspor membawa badge serta disclaimer sintetis.

### Jalur produksi
1. Pengguna memilih survei yang telah dipublikasikan.
2. Sistem memakai snapshot publikasi aktif dan respons pada versi aktif.
3. Production Report Engine membentuk model laporan produksi.
4. Pengguna meninjau angka, desain, narasi, dan keterbatasan.
5. Ekspor hanya dilakukan setelah sumber dan status produksi dapat diverifikasi.

Penyimpanan desain Report Designer per proyek saat ini perlu dibedakan: penyimpanan lokal dalam demo dan kebutuhan penyimpanan online lintas perangkat.

## 12. State yang harus ditangani

Setiap alur harus mempertimbangkan:
- Belum login.
- Tidak memiliki organisasi.
- Tidak memiliki izin.
- Tidak ada data.
- Draft lokal.
- Sinkronisasi.
- Timeout.
- Respons gagal dikirim.
- Versi survei berubah.
- Status publikasi.
- Data belum cukup.
- Fitur belum tersedia.

## 13. Arah AI

AI yang akan datang dianggap sebagai bantuan, dengan alur:
1. Pengguna memberikan ide atau dokumen.
2. AI menyarankan struktur.
3. Pengguna meninjau.
4. Pengguna menyetujui atau mengubah.
5. Alur menyimpan hasil sebagai draft.

Pada tahap awal, AI dapat membantu mengembangkan ide, tujuan, dan pertanyaan survei. Pada tahap analisis, AI dapat membantu menjelaskan pola dan menyusun interpretasi berdasarkan hasil yang sudah dihitung. Perhitungan tetap berasal dari mesin pengolahan data.

AI tidak boleh menerbitkan, menghapus, mengarang angka, atau mengubah hasil yang disetujui tanpa konfirmasi. Status AI tahap awal masih perlu dikonfirmasi; implementasi AI tidak menjadi prioritas saat ini.
