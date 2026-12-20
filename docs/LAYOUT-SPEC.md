# Layout Specification Survei App

## Status dokumen
- **Status:** Spesifikasi perilaku layout dan prioritas redesign
- **Tidak mengubah:** Route, struktur navigasi, data, atau fungsi

## 1. Prinsip layout global

### Mobile-first
- Semua task utama dirancang untuk satu kolom.
- Target sentuh cukup besar untuk penggunaan jari.
- Konten utama memiliki jarak aman dari tepi viewport.
- Bottom navigation tidak menutupi aksi atau konten.
- Header fokus digunakan pada alur kerja yang memerlukan konsentrasi.
- Semua halaman—termasuk Master, Akun, Panduan, survei publik, laporan, dan Report Designer—mengikuti keluarga visual yang sama.

### Desktop
- Konten tidak dipaksakan melebar.
- Layout memiliki struktur kolom yang mendukung pemindaian dan efisiensi.
- Navigasi desktop membutuhkan keputusan final karena saat ini aplikasi memakai bottom navigation.
- Dashboard dan workspace harus memanfaatkan lebar tanpa kehilangan rasa ringkas.

## 2. Landing page

### Struktur
Urutan saat ini:
1. Brand dan aksi menu.
2. Hero ringkas.
3. CTA membuat kuesioner.
4. CTA demo.
5. Kategori survei.
6. Langkah dari ide sampai laporan.
7. Bantuan AI dengan status “Segera hadir”.
8. Panduan & Edukasi.
9. CTA akhir dan WhatsApp.

### Mobile
- Hero tetap ringkas dan tidak menghabiskan layar pembuka.
- CTA utama berada lebih awal.
- Tabs kategori dapat dibaca dan ditekan dengan nyaman.
- Section dipisahkan dengan section title dan ruang yang jelas.
- Urutan konten tidak boleh menjadi deretan kartu visual yang berulang.

### Desktop
- Konten dapat diperluas secara proporsional.
- Hero dapat memakai layout dua kolom jika keputusan visual telah disetujui.
- Tidak boleh mempertahankan pembatas sempit yang terlihat seperti layar mobile pada monitor lebar.
- Tombol dan section tetap membentuk satu alur pembacaan.

## 3. Beranda/dashboard

### Struktur
- Sapaan singkat.
- Prompt login atau status akun.
- Survei terbaru.
- Aksi utama berikutnya.
- Contoh atau bantuan yang relevan.

### Mobile
- Informasi utama lebih dulu.
- Tindakan berikutnya tidak tersembunyi di bawah banyak card.
- Kartu ringkas dan mudah dipindai.
- Bottom navigation tetap tersedia kecuali mode fokus.

### Desktop
- Menunggu data nyata untuk ringkasan jumlah, aktivitas, dan sinkronisasi.
- Tidak boleh menampilkan angka atau aktivitas palsu.
- Layout dapat memisahkan area utama dan panel samping jika disetujui.
- Kerapian dan efisiensi menjadi prioritas.

## 4. Survei Saya

### Mobile
- Menunjukkan status login sebelum daftar proyek.
- Draft lokal tetap mudah ditemukan.
- Daftar survei menggunakan card ringkas.
- Aksi tersedia dan tidak menumpuk.
- Tombol masuk atau membuat survei lokal jelas.

### Desktop
- Daftar dapat memakai tabel ringan atau daftar card sesuai kebutuhan.
- Informasi status, versi, dan tanggal harus mudah dipindai.
- Toolbar filter tidak boleh memenuhi halaman.

## 5. Buat Survei

### Mobile
- Gunakan langkah dan card seleksi yang lebar.
- Field tidak boleh berada berdampingan kecuali cukup lebar.
- Pertanyaan dapat diedit satu per satu.
- Aksi kembali, lanjut, dan simpan memiliki posisi yang konsisten.
- Preview tidak boleh menutupi pekerjaan utama.

### Desktop
- Builder dapat memakai area pertanyaan dan preview jika diputuskan.
- Kontrol editor tidak boleh terlalu padat.
- Pengaturan kompleks dipisahkan ke panel atau langkah.
- Pengalaman Typeform ingin diprioritaskan: satu tugas, satu area fokus.

### Builder
Builder berstatus implementasi lokal dan online terbatas.

Wajib dipertahankan:
- Draft lokal.
- Judul dan pertanyaan.
- Pilihan jenis pertanyaan.
- Pengaturan jawaban.
- Penyimpanan.
- Preview.
- Publikasi.

## 6. Master & Contoh

### Mobile
- Pencarian mudah ditemukan.
- Template pilihan dapat tampil sebagai card atau carousel yang tidak memotong teks.
- Kategori dapat ditempatkan sebagai accordion atau daftar.
- Preview dan gunakan template harus memiliki aksi yang jelas.

### Desktop
- Template dapat ditampilkan dalam grid.
- Detail template tidak boleh terlalu padat.
- Filter kategori dapat terlihat tanpa mengubah struktur halaman.

## 7. Workspace survei

### Mobile
- Tab proyek dapat discroll horizontal.
- Tab aktif harus jelas.
- Builder dapat memakai mode fokus.
- Ringkasan menggunakan card atau field yang tidak terlalu padat.
- Respons memakai daftar dan detail yang dapat dibuka bertahap.
- Tabel respons dapat dipindah ke tampilan card atau scroll yang aman.

### Desktop
- Ringkasan dapat memakai field grup atau dua area informasi.
- Tab tetap ringkas.
- Respons dapat memakai toolbar, list, dan detail dengan kolom yang proporsional.
- Laporan memiliki area toolbar, preview, dan pengaturan terpisah.

### Tab proyek
Urutan yang tersedia saat ini:
1. Ringkasan
2. Builder
3. Publikasi
4. Respons
5. Analisis
6. Laporan

Analisis dan laporan pada workspace belum boleh disamakan statusnya dengan fitur produksi aktif.

## 8. AI

AI yang sudah diberi status “Segera hadir” tidak boleh dijadikan komponen visual dominan.

Aturan layout AI:
- Muncul sebagai bantuan konteks, bukan blok promosi besar.
- Tidak mengubah alur utama secara diam-diam.
- Menunjukkan bahwa hasil perlu ditinjau.
- Tidak membuat klaim atau analisis final tanpa sumber.
- Dapat muncul sebagai banner, panel samping, atau dialog sesuai konteks.

Penempatan final AI menunggu keputusan desain dan ketersediaan fungsi.

## 9. Akun

### Mobile
- Form login singkat.
- Label field selalu terlihat.
- Aksi masuk, daftar, dan lupa kata sandi tidak saling bersaing.
- Status pemulihan kata sandi mudah dibaca.

### Desktop
- Form tidak terlalu lebar.
- Tidak perlu menggunakan dua area visual yang tidak mendukung tugas.
- Pesan akun dan organisasi ditempatkan dekat konteks.

## 10. Respons

### Mobile
- Ringkasan jumlah respons jelas.
- Filter dapat dibuka bertahap atau tersusun vertikal.
- Detail respons tidak menggunakan tabel dua dimensi pada layar sempit.
- Pagination mudah dijangkau.
- Ekspor hanya muncul jika tersedia.

### Desktop
- Filter berada dalam satu toolbar.
- Daftar respons dapat menggunakan kolom ringkas.
- Detail respons dapat terbuka pada panel samping atau area bawah.
- Tindakan follow-up tidak boleh menampilkan metadata internal yang bukan milik pengguna.

## 11. Analisis

Analisis produksi belum menjadi fitur aktif penuh. Layout harus menyediakan:
- Area filter.
- Ringkasan.
- Grafik.
- Tabel pendukung.
- Status data dan sumber.

Sampai ada data nyata, analisis tidak boleh menampilkan angka contoh seolah-olah produksi.

## 12. Laporan

Laporan tersedia dalam bentuk demo dan engine laporan tertentu. Untuk workspace produksi:
- Menampilkan status dan sumber data.
- Menyediakan area desain atau template.
- Memisahkan pengaturan, preview, dan tindakan ekspor.
- Memastikan ekspor tetap dapat dibaca.

Perancang laporan tidak boleh mengubah data atau menyimpan interpretasi sebagai fakta otomatis tanpa tinjauan.

### Pemisahan jalur laporan
- Demo Report Engine hanya digunakan oleh demo dan dataset sintetis.
- Production Report Engine hanya boleh memakai survei aktif, snapshot aktif, dan respons produksi.
- Editor dan hasil demo harus membawa penanda sintetis.
- Penyimpanan Report Designer lokal per proyek tidak boleh dianggap sinkron online lintas perangkat.
- Penyimpanan online Report Designer masih memerlukan konfirmasi schema, RLS, API, dan mekanisme persistence.

## 13. Survei publik

### Mobile
- Satu pertanyaan atau satu section dapat menjadi fokus.
- Header ringan.
- Banner tidak memakan seluruh layar.
- Tombol lanjut dan kirim mudah dijangkau.
- Pesan upload atau follow-up hanya muncul jika fitur benar-benar aktif.

### Desktop
- Konten dibatasi untuk menjaga kenyamanan membaca.
- Header dan banner proporsional.
- Tidak perlu meniru dashboard dalam halaman responden.
- Urutan pertanyaan harus jelas.

## 14. Demo

Demo data simulasi harus jelas sebagai simulasi:
- Disclaimer terlihat.
- Dataset sintetik ditandai.
- Template laporan dibedakan dari laporan produksi.
- Ekspor hanya menggunakan data simulasi atau data yang dapat diverifikasi.

## 15. Panduan dan edukasi

- Header ringkas.
- Pencarian mudah ditemukan.
- Materi dasar ditempatkan sebelum tab kategori.
- Kategori Akademik, Bisnis, dan Organisasi tetap sebagai konteks.
- Artikel memiliki CTA menuju fitur yang relevan.
- Accordion atau panel digunakan untuk progresive disclosure.

## 16. Breakpoint

Nilai breakpoint final belum ditetapkan. Penggunaan saat ini mencakup beberapa nilai seperti 340, 390, 440, 480, 520, 600, 680, 700, 720, 760, 850, 960, dan 1200 px pada stylesheet.

Nilai ini merupakan baseline implementasi, bukan satu skala final.

## 17. Keputusan layout yang menunggu persetujuan

- Lebar konten final landing dan dashboard.
- Bentuk adaptasi desktop.
- Penggunaan sidebar pengganti atau pelengkap bottom navigation.
- Layout builder dua panel atau satu panel.
- Layout detail respons.
- Layout laporan.
- Penetapan breakpoint resmi.
