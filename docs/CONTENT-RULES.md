# Aturan Konten Survei App

## Status dokumen
- **Bahasa utama:** Bahasa Indonesia
- **Status:** Aturan resmi untuk penamaan, pesan, dan kopian antarmuka

## 1. Gaya bahasa

Gunakan bahasa Indonesia yang:
- Jelas.
- Singkat.
- Ramah.
- Profesional.
- Mudah dipahami pengguna umum.
- Konsisten dengan istilah yang sudah digunakan.

Hindari:
- Kalimat jargon yang tidak dijelaskan.
- Frasa pemasaran yang terlalu panjang.
- Istilah akademik sebagai bahasa utama pada fungsi umum.
- Penggunaan kata “kamu” dan “Anda” dalam satu alur.
- Kalimat yang menyalahkan pengguna.
- Klaim AI atau hasil otomatis yang belum dapat diverifikasi.

Untuk alur utama saat ini, gunakan gaya ringkas dan langsung.

## 2. Istilah produk

Istilah yang digunakan pada navigasi aktual:

| Istilah | Penggunaan |
|---|---|
| Beranda | Halaman ringkasan |
| Survei Saya | Daftar dan workspace survei |
| Buat Survei | Pembuatan atau builder survei |
| Master & Contoh | Koleksi template |
| Akun Saya | Autentikasi dan identitas |
| Panduan & Edukasi | Belajar dan penggunaan |
| Ringkasan | Ringkasan proyek |
| Builder | Penyusunan survei |
| Publikasi | Penerbitan survei |
| Respons | Jawaban responden |
| Analisis | Pengolahan dan ringkasan hasil |
| Laporan | Penyusunan laporan |

Istilah tambahan yang harus dibedakan:
- **Demo**: data sintetis atau simulasi.
- **Produksi**: data dari survei dan respons nyata.
- **Report Engine demo**: engine khusus untuk laporan simulasi.
- **Production Report Engine**: engine khusus untuk data produksi.
- **Report Designer**: pengaturan tampilan dan identitas laporan.

Istilah lama seperti “Proyek” dapat digunakan sebagai nama konsep jika konteksnya sama dengan Survei Saya, tetapi tidak mengubah label navigasi.

## 3. Judul halaman

- Judul menggunakan satu frasa utama.
- Hindari judul yang menjelaskan seluruh deskripsi.
- Judul tidak memakai titik kecuali merupakan kalimat lengkap yang diperlukan.
- Gunakan struktur yang konsisten:
  - `Survei Saya`
  - `Buat Survei`
  - `Akun Saya`
  - `Panduan & Edukasi`

Contoh yang harus dihindari:
- `Formulir Kuesioner untuk Membuat Instrumen Survei Anda`
- `Workspace Manajemen dan Pengumpulan Data Responden Survei`

## 4. Deskripsi

- Maksimal menjelaskan manfaat dan langkah berikutnya.
- Gunakan satu hingga dua kalimat pada section ringkas.
- Hindari pengulangan judul.
- Tulis sebagai informasi, bukan iklan.

## 5. Tombol

Gunakan kata kerja:
- Masuk
- Daftar akun
- Buat survei
- Buat Survei Baru
- Gunakan Template
- Preview
- Simpan
- Publikasikan
- Salin tautan
- Kembali
- Tutup
- Ekspor

Gunakan aksen kapital sesuai label yang sudah digunakan pada aplikasi. Hindari label pasif seperti:
- `Klik di sini`
- `Proses ini akan`
- `Selanjutnya`

## 6. Placeholder

Placeholder boleh memberi contoh atau konteks:
- `Beri judul survei`
- `Tulis pertanyaan`
- `Satu pilihan per baris`
- `Cari template survei`
- `Contoh: layanan publik, pasien, pelanggan`

Placeholder tidak boleh menjadi satu-satunya label field.

## 7. Pesan status

Gunakan status yang spesifik:
- `Draf tersimpan`
- `Draf belum tersimpan`
- `Menunggu respons`
- `Survei diterbitkan`
- `Belum ada respons`
- `Sedang memuat`
- `Segera hadir`

Untuk laporan, gunakan status yang membedakan sumber:
- `Data simulasi`
- `Respons produksi`
- `Belum dipublikasikan`
- `Belum ada respons`
- `Tersimpan lokal`
- `Menunggu penyimpanan online`

Pesan status tidak boleh menyatakan keberhasilan yang belum diketahui.

## 8. Pesan sukses

Contoh:
- `Survei berhasil disimpan secara lokal.`
- `Survei berhasil diterbitkan. Tautan publik siap dibagikan.`
- `Respons berhasil dikirim.`
- `Akun berhasil masuk.`

Pesan sukses harus menyebut objek yang diproses.

## 9. Pesan error

Struktur:
1. Apa yang terjadi.
2. Apa yang perlu dilakukan pengguna.

Contoh:
- `Survei tidak dapat dibuka. Periksa koneksi lalu coba lagi.`
- `Workspace survei tidak dapat dibuka dalam 8 detik. Periksa koneksi lalu coba lagi.`
- `Login diperlukan untuk tindakan ini.`
- `Buat organisasi sebelum menyimpan survei secara online.`

Hindari:
- Stack trace sebagai pesan utama.
- Kalimat menyalahkan pengguna.
- Pesan umum seperti `Terjadi kesalahan`.

## 10. Empty state

Contoh struktur:
- `Belum ada survei.`
- `Mulai dengan survei baru atau pilih contoh yang tersedia.`
- Aksi utama: `Buat Survei Baru`.

Untuk respons:
- `Belum ada respons.`
- `Bagikan survei untuk mulai mengumpulkan jawaban.`

## 11. Loading state

Gunakan pesan yang menyebut konteks:
- `Memuat survei...`
- `Memuat respons...`
- `Memuat workspace proyek...`
- `Menyimpan draft...`

Hindari animasi atau teks yang menutupi seluruh halaman untuk proses singkat.

## 12. Konfirmasi

Gunakan konfirmasi untuk:
- Penghapusan.
- Publikasi jika ada konsekuensi.
- Perubahan yang membatalkan draft atau versi.
- Tindakan yang tidak dapat dibatalkan.

Konfirmasi harus menyebut:
- Tindakan.
- Dampaknya.
- Aksi primer.
- Aksi pembatalan.

## 13. Status AI

Jika AI belum tersedia:
- `Segera hadir`
- `AI nanti dapat membantu menyempurnakan pertanyaan dan menjelaskan hasil.`

Jika fitur AI tersedia:
- Nyatakan bahwa hasil perlu ditinjau.
- Hindari klaim bahwa AI adalah sumber final.
- Hindari menyebut hasil sebagai fakta jika masih berupa saran.

Jika fitur AI belum dikonfirmasi:
- Jangan menampilkan statusnya sebagai tersedia.
- Jangan menuliskan bahwa interpretasi sudah dibuat AI.
- Gunakan `Status AI perlu dikonfirmasi`.

## 14. Istilah teknis

Istilah teknis boleh digunakan jika fungsi memang membutuhkannya:
- Validitas.
- Reliabilitas.
- Respons.
- Snapshot.
- Versi.
- Organisasi.
- RLS.
- Publikasi.

Untuk istilah teknis, berikan penjelasan ringkas pada konteks pengguna.

## 15. Klaim yang tidak boleh ditulis

Jangan menulis klaim berikut sebagai fakta aktif:
- Analisis otomatis sudah tersedia secara penuh.
- Laporan AI sudah final.
- Statistik sudah tervalidasi.
- Sampel sudah direkomendasikan oleh AI.
- Semua organisasi dapat mengakses semua survei.
- Semua respons dapat diekspor tanpa batas.
- Fitur WhatsApp otomatis aktif.
