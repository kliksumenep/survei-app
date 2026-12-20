# PRD Survei App

## Status dokumen
- **Versi:** 1.0
- **Status:** Draf resmi untuk penyelarasan produk dan desain
- **Fungsi:** Sumber acuan untuk produk, dokumentasi, desain, dan implementasi

## 1. Ringkasan produk

Survei App adalah platform penelitian dan survei berbantuan AI untuk membantu pengguna membuat pertanyaan, mengumpulkan jawaban, mengolah respons, menganalisis hasil, dan menyusun laporan dalam satu pengalaman terpadu.

Tagline yang digunakan saat ini: **Dari Ide, Jadi Temuan.**

## 1.1 Status bukti per 19 Desember 2026

Dokumen ini membedakan status berdasarkan bukti yang tersedia:

| Status | Arti |
|---|---|
| Sudah dibuat | Implementasi antarmuka atau modul telah ditemukan dalam repository |
| Sudah diuji dalam cakupan tertentu | Ada unit, mock, atau pengujian lokal yang membuktikan perilaku terbatas |
| Perlu pengujian langsung | Backend, browser, atau alur lintas layar belum diuji dalam kondisi nyata |
| Sedang dikembangkan | Implementasi ada tetapi masih mempunyai batas atau pekerjaan terbuka |
| Rencana | Belum memiliki bukti implementasi atau hanya merupakan arah produk |

Fitur visual tidak boleh dinyatakan siap produksi hanya karena antarmukanya tersedia.

## 2. Visi

Membuat proses penelitian dan survei lebih mudah dijalankan tanpa menghilangkan ketelitian, pemeriksaan, dan kendali pengguna.

## 3. Tujuan produk

1. Memudahkan pengguna mulai menyusun survei dari ide, template, atau master.
2. Menyediakan builder yang dapat digunakan untuk draf lokal maupun penyimpanan online.
3. Memungkinkan penerbitan survei dan pengumpulan respons melalui tautan publik.
4. Menyediakan ruang kerja untuk melihat respons, ringkasan, dan laporan.
5. Menjaga proses penggunaan tetap sederhana untuk pengguna akademik, bisnis, organisasi, dan layanan publik.
6. Menggunakan AI sebagai pembantu yang dapat ditinjau pengguna, bukan pengganti keputusan pengguna.

## 4. Segmen pengguna

### Pengguna utama saat ini
- Mahasiswa dan peneliti akademik.
- Pelaku usaha dan tim pemasaran.
- Instansi pemerintah dan layanan publik.
- Organisasi, komunitas, rumah sakit, sekolah, SDM, lembaga riset, LSM, dan pariwisata.

### Peran teknis yang dikenal
- Pemilik organisasi.
- Admin organisasi.
- Analisis respons.
- Anggota organisasi.
- Responden publik.
- Super Admin aplikasi.

Peran ini mengikuti kontrol akses backend dan tidak boleh diperlakukan sebagai menu atau fungsi baru tanpa keputusan khusus.

## 5. Kebutuhan pengguna

### Kebutuhan inti
- Memahami apa yang perlu ditanyakan.
- Memulai dari template atau membuat survei sendiri.
- Mengubah pertanyaan dan pengaturan dengan aman.
- Menyimpan draf dan melanjutkan pekerjaan.
- Mempublikasikan survei.
- Membagikan tautan kepada responden.
- Melihat respons yang masuk.
- Meninjau hasil dan menyusun laporan.
- Mengakses panduan dan edukasi tanpa meninggalkan konteks produk.

### Kebutuhan yang berstatus terbatas
- Bantuan AI untuk penyusunan pertanyaan atau pembacaan hasil.
- Analisis lanjutan.
- Laporan lanjutan.
- Sinkronisasi dan fitur organisasi yang bergantung pada autentikasi.

## 6. Fitur yang tersedia

### Landing publik
- Pengantar produk.
- Pintu masuk membuat kuesioner.
- Akses demo data simulasi.
- Pilihan kategori umum.
- Langkah dari ide sampai laporan.
- Tautan panduan dan WhatsApp.

### Beranda
- Sapaan pengguna.
- Pemberitahuan status akun.
- Survei terbaru atau empty state.
- Pintu masuk contoh survei dan pembuatan survei.

### Survei Saya
- Daftar survei milik pengguna atau organisasi setelah login.
- Status draft dan versi terbit.
- Draft lokal tetap dapat digunakan melalui builder.
- Pintu masuk ringkasan, builder, publikasi, respons, analisis, dan laporan pada workspace.

### Buat Survei
- Pemilihan template atau mulai sendiri.
- Penyusunan pertanyaan.
- Pengaturan survei.
- Draft lokal.
- Penyimpanan dan publikasi online setelah login serta kebutuhan organisasi terpenuhi.

### Master & Contoh
- Pencarian dan penjelajahan template.
- Preview template.
- Penggunaan template sebagai salinan awal.
- Pengelompokan berbagai kategori survei.

### Akun Saya
- Masuk.
- Daftar akun.
- Pemulihan kata sandi.
- Kelola informasi akun dan organisasi.

### Workspace Survei
- Ringkasan proyek.
- Builder.
- Publikasi.
- Respons.
- Analisis sebagai tab berstatus terbatas.
- Laporan sebagai tab yang tersedia pada beberapa alur demo/workspace.

### Survei publik
- Menampilkan snapshot survei yang diterbitkan.
- Mengirim respons.
- Halaman pembuka dan halaman terima kasih.
- Konsumsi snapshot melalui renderer bersama.

### Demo data simulasi
- Dataset sintetik.
- Profil responden dan jawaban simulasi.
- Visualisasi.
- Perancang laporan.
- Ekspor PDF, Excel, dan CSV.

Demo Report Engine dan Production Report Engine adalah dua jalur terpisah.

- Demo Report Engine memakai dataset sintetik dan bukan respons nyata.
- Production Report Engine memakai survei aktif, snapshot aktif, dan respons produksi.
- Design dan laporan demo tidak boleh menjadi bukti bahwa laporan produksi sudah siap.
- Penyimpanan Report Designer per proyek secara lokal tersedia untuk demo; penyimpanan online lintas perangkat belum dikonfirmasi.

## 7. Fitur yang belum dapat dianggap tersedia

Bagian berikut tidak boleh disebut sebagai fitur produksi aktif tanpa bukti implementasi dan persetujuan:
- AI produksi untuk menyusun atau menganalisis survei.
- Analisis respons Supabase produksi secara lengkap.
- Laporan otomatis yang sepenuhnya menghasilkan interpretasi final.
- Upload berkas responden.
- Notifikasi WhatsApp otomatis.
- Penutupan atau pembukaan kembali survei melalui kontrak backend aktif.
- Prediksi jumlah responden atau rekomendasi sampling yang belum tersedia sebagai layanan.
- Analisis cross-tab produksi dan interpretasi AI yang belum diuji.
- Pengujian end-to-end produksi dari pembuatan survei sampai laporan.
- Penyimpanan report design lintas perangkat pada backend produksi.

## 7.1 Status laporan 19 Desember 2026

Automated suite repository saat ini dapat melaporkan 111 tes lulus dalam satu aggregate run. Angka tersebut tidak boleh dipakai sebagai bukti bahwa seluruh aplikasi produksi sudah siap.

- Pengujian laporan demo harus dibaca sebagai bukti jalur demo.
- Pengujian produksi terbatas pada engine dan unit/mock tertentu.
- Alur browser produksi autentikasi, publikasi nyata, respons nyata, penyimpanan desain, dan laporan end-to-end masih memerlukan pengujian langsung.
- Laporan demo tidak boleh mencampurkan dataset sintetis dengan respons produksi.

## 8. Prioritas

Urutan roadmap teknis yang disepakati untuk dokumen ini adalah:

1. Stabilitas Production Report Engine dan pengujian end-to-end.
2. Konfirmasi serta penyelesaian penyimpanan Report Designer per proyek.
3. Peningkatan kemampuan analisis.
4. Penyempurnaan struktur dan kualitas laporan.
5. Pengujian alur lengkap dari pembuatan hingga laporan.
6. Persiapan onboarding, keamanan, dokumentasi, dan beta.

Penyempurnaan visual menjadi arah lintas produk, tetapi tidak mengubah urutan roadmap teknis di atas.

## 9. Ruang lingkup dan pembatasan

Dokumen ini tidak mengubah:
- Route.
- Struktur menu utama.
- Data.
- Konfigurasi.
- Integrasi Supabase.
- Keputusan fitur lama.

Dokumen ini menjadi dasar untuk pengembangan berikutnya setelah persetujuan.

## 10. Keputusan yang masih membutuhkan persetujuan

- Rencana desktop untuk mengubah atau tidak mengubah bottom navigation.
- Pembatasan lebar konten dan penggunaan sidebar desktop.
- Batasan final nilai spacing, radius, ukuran tombol, dan tipe skala.
- Status serta desain analisis produksi.
- Status serta desain laporan produksi.
- Ruang lingkup dan perilaku AI yang benar-benar tersedia.
- Nama produk, logo final, domain, dan nomor WhatsApp permanen.
- Status dan desain penyimpanan Report Designer online per proyek.
- Apakah ada kebutuhan penyimpanan riwayat desain atau satu desain aktif.
- Lingkup pengujian end-to-end produksi.
- Status penggunaan AI tahap awal dan tahap analisis.
