# Implementation Rules Survei App

## Status dokumen
- **Status:** Pedoman implementasi Copilot dan pengembang
- **Batas:** Tidak mengubah kode, route, data, atau konfigurasi

## 1. Sumber kebenaran

Urutan acuan untuk implementasi:
1. Route dan struktur navigasi aktual.
2. PRD dan keputusan produk yang disepakati.
3. Arahan desain dan layout.
4. Design system.
5. Aturan konten.
6. Implementasi kode yang sudah berjalan.

Jika ada konflik, berhenti dan laporkan konflik sebelum mengubah kode.

## 2. Struktur navigasi yang wajib dipertahankan

Navigasi utama tetap lima item:
- Beranda
- Survei Saya
- Buat Survei
- Master & Contoh
- Akun Saya

Route yang sudah ada tetap dipertahankan. Alias lama tidak boleh dihapus atau dialihkan tanpa persetujuan.

## 3. Prinsip perubahan

Setiap perubahan harus:
- Mempertahankan fungsi.
- Mempertahankan route.
- Mempertahankan data.
- Mempertahankan konfigurasi.
- Mempertahankan alur pengguna yang sudah disepakati.
- Berbasis pada satu tujuan yang dapat diuji.

Jangan membundel perubahan visual dengan perubahan fungsi, data, atau integrasi.

## 4. Komponen bersama

Komponen yang harus dipusatkan atau digunakan bersama bila tersedia:
- Header normal.
- Header fokus.
- Bottom navigation.
- Drawer.
- Tombol.
- Badge.
- Card.
- Modal.
- Form field.
- Empty state.
- Loading state.
- Error state.

Komponen bersama harus ditempatkan dan digunakan dengan pola yang sudah ada.

## 5. Larangan duplikasi CSS

Hindari:
- Menambahkan CSS khusus untuk meniru komponen global.
- Menambahkan variasi warna manual pada stylesheet halaman.
- Menulis ulang tombol yang sama dengan class baru.
- Menulis ulang card yang sama dengan padding atau radius yang berbeda.
- Menambahkan override yang hanya berlaku pada satu viewport tanpa alasan.

Jika styling halaman khusus diperlukan:
- Harus terkait dengan fungsi unik halaman.
- Harus menggunakan komponen bersama sebagai dasar.
- Harus dapat dijelaskan dalam dokumentasi atau review.

## 6. Tidak ada design token tanpa persetujuan

Implementasi baru tidak boleh sekaligus menetapkan:
- Skala radius final.
- Skala spacing final.
- Titik breakpoint final.
- Skala tipografi final.
- Palet status final.

Nilai yang sudah ada dapat dipertahankan sebagai baseline sampai disetujui.

## 7. Warna

- Hijau `#176B55` adalah warna identitas yang disepakati.
- Biru tua lama tidak boleh menjadi asumsi identitas baru.
- Warna harus didefinisikan dan dipakai secara konsisten setelah persetujuan.
- Warna status tidak boleh menjadi identitas brand.
- Kontras teks dan fokus wajib diperiksa.

## 8. Tipografi

- Plus Jakarta Sans adalah font utama aktual.
- Ukuran final tidak boleh ditetapkan tanpa review.
- Hierarki harus mengikuti documentasi, bukan selector acak.
- Hindari menambah override font pada setiap halaman.

## 9. HTML dan JavaScript

Sebelum implementasi:
- Baca struktur markup yang sudah berjalan.
- Gunakan pola render yang sudah ada.
- Hindari menambah dependency atau build step tanpa persetujuan.
- Hindari refactor besar yang tidak berkaitan.
- Jangan mengubah route saat menata tampilan.
- Jangan mengubah nama data atau schema.

## 10. Integrasi backend

Pedoman:
- Jangan menganggap publishable key sebagai secret.
- Jangan menaruh service-role key di frontend.
- Jangan melewati RLS atau permission dari frontend.
- Jangan mengubah RPC atau schema saat mengganti layout.
- Jangan mengubah payload public response untuk tujuan visual.

Autentikasi dan penyimpanan tetap mengikuti kontrak Supabase yang sudah ada.

### Pemisahan engine laporan
- Demo dan produksi tidak boleh memakai satu jalur data secara implisit.
- Demo Report Engine tidak boleh memanggil atau menerima `survei.responses` nyata.
- Production Report Engine tidak boleh memanggil dataset sintetis sebagai fallback.
- Report Designer hanya mengubah tampilan dan identitas; tidak boleh mengubah angka.
- Penyimpanan desain lokal tidak boleh disebut penyimpanan online.
- Penyimpanan Report Designer online memerlukan table, RLS, API, dan pengujian lintas perangkat.

## 11. AI

- AI hanya boleh ditampilkan sebagai fitur saat statusnya jelas.
- Status “Segera hadir” tidak boleh dihapus tanpa persetujuan.
- Prompt, model, dan provider tidak boleh ditambahkan sebagai perubahan UI tanpa kebutuhan backend yang ditentukan.
- Hasil AI harus dapat ditinjau pengguna.
- Hasil AI tidak boleh dipublikasikan atau disimpan sebagai final tanpa konfirmasi.
- Perhitungan tetap berasal dari mesin pengolahan data.
- AI tahap awal dan tahap analisis adalah arah produk, bukan fitur yang wajib tersedia saat implementasi visual.
- Status ketersediaan AI tahap awal harus dikonfirmasi sebelum UI AI ditambahkan.

## 12. Pengujian

Pengujian minimal untuk perubahan UI:
- Desktop.
- Mobile.
- Keyboard.
- Scroll.
- Tabel dan overflow.
- Modal dan drawer.
- Empty state.
- Loading state.
- Error state.
- Navigasi utama.
- Route yang terdampak.

Pengujian integrasi tetap mempertimbangkan:
- Login.
- Organization membership.
- Draft lokal.
- Draft online.
- Publikasi.
- Respons publik.
- Respons terautentikasi.
- Ekspor.

### Bukti pengujian laporan
- 111 tes dapat berhasil dalam aggregate run repository saat ini, tetapi bukan bukti aplikasi produksi siap.
- Suite Demo Report Engine membuktikan perilaku terbatas pada jalur sintetis.
- Suite Production Report Engine membuktikan perilaku terbatas pada unit engine dan export.
- Suite Report Designer membuktikan penyimpanan dan isolation lokal pada cakupan test.
- Pengujian browser, autentikasi nyata, Supabase nyata, lintas versi respons, lintas perangkat, dan alur pembuatan hingga laporan tetap wajib.

## 13. Verifikasi implementasi

Sebelum menyatakan selesai:
1. Jalankan test yang relevan.
2. Periksa perubahan file git.
3. Pastikan tidak ada file di luar cakupan yang berubah.
4. Pastikan route lama masih dapat dibuka.
5. Pastikan fungsi lama tidak berubah.
6. Laporkan perubahan yang belum teruji.

## 14. Prosedur perubahan

Setiap batch perubahan harus memiliki urutan:
1. Tujuan perubahan.
2. Halaman yang terdampak.
3. Komponen yang dipakai atau diperbarui.
4. Risk and regression.
5. Pengujian.
6. Status persetujuan.

Jangan melakukan redesign lintas banyak halaman dalam satu perubahan tanpa persetujuan batch.

## 15. Prioritas halaman implementasi

Urutan implementasi desain harus disetujui sebelum eksekusi.

Urutan roadmap teknis tetap:
1. Stabilitas Production Report Engine dan pengujian end-to-end.
2. Konfirmasi serta penyelesaian penyimpanan Report Designer per proyek.
3. Peningkatan kemampuan analisis.
4. Penyempurnaan struktur dan kualitas laporan.
5. Pengujian alur lengkap dari pembuatan hingga laporan.
6. Persiapan onboarding, keamanan, dokumentasi, dan beta.

Penyempurnaan visual dapat berjalan sebagai arah lintas produk, tetapi tidak mengubah prioritas roadmap teknis di atas.

## 16. Larangan lain

Tidak boleh:
- Melakukan commit atau push tanpa permintaan eksplisit.
- Mengubah data atau fixture hanya untuk menyesuaikan tampilan.
- Menambahkan data palsu sebagai state produksi.
- Mengubah domain, logo, nama, atau nomor WhatsApp tanpa persetujuan.
- Mengubah meta publikasi atau indexing tanpa persetujuan.
- Menghapus dokumentasi lama yang masih dapat digunakan sebagai referensi.

## 17. Persetujuan implementasi

Implementasi tidak boleh dimulai sebelum:
- Arahan visual disetujui.
- Page priority disetujui.
- Nilai visual final disetujui.
- Scope desktop disetujui.
- Status AI, analisis, dan laporan disetujui.
