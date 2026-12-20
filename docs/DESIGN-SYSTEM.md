# Design System Survei App

## Status dokumen
- **Status:** Aturan arah dan penggunaan komponen
- **Batas:** Tidak mendefinisikan atau mengubah design token kode
- **Warna disepakati:** Hijau `#176B55` sebagai identitas utama

## 1. Prinsip komponen

Setiap komponen harus:
- Memiliki satu tujuan visual yang jelas.
- Dapat digunakan pada mobile dan desktop.
- Memiliki state default, hover, aktif, fokus, nonaktif, dan error jika relevan.
- Menggunakan nama komponen yang konsisten.
- Dapat memakai styling halaman khusus hanya untuk varian yang benar-benar unik.

## 2. Warna

### Warna identitas
| Peran | Arahan | Status |
|---|---|---|
| Identitas utama | Hijau `#176B55` | Disepakati |
| Aksi primer | Hijau identitas | Menunggu aturan state final |
| Active navigation | Hijau identitas atau mint `#E7F5EF` | Menunggu pemilihan varian |
| Latar utama | Putih | Disepakati |
| Latar sekunder | Abu-abu sangat muda | Disepakati |
| Aksen lembut | Mint `#E7F5EF` | Disepakati sebagai aksen |

### Warna teks
- Teks utama harus gelap, mudah dibaca, dan tidak bergantung pada warna identitas.
- Teks sekunder digunakan untuk penjelasan, metadata, dan label.
- Teks pada aksi primer harus memiliki kontras yang memadai.

### Warna semantik
Warna semantik digunakan untuk:
- Informasi.
- Peringatan.
- Error.
- Sukses.
- Status menunggu atau belum tersedia.

Warna semantik tidak boleh menjadi latar dominan atau menggantikan warna identitas sebagai identitas brand.

### Warna baseline yang perlu konsolidasi
Implementasi saat ini masih memuat kombinasi biru tua dan abu-abu manual. Warna tersebut akan dikonsolidasi pada fase implementasi, bukan dijadikan sumber baru.

Mint tidak boleh digunakan sebagai latar primer untuk sebagian besar halaman. Gunakan mint untuk highlight, active state, panel pendukung, atau informasi singkat.

## 3. Tipografi

### Font
Font utama saat ini adalah **Plus Jakarta Sans**, dilengkapi fallback sistem.

### Hierarki semantik
- Judul halaman.
- Judul section.
- Judul kartu atau panel.
- Body.
- Label.
- Caption dan metadata.

### Aturan
- Satu halaman memiliki satu judul utama.
- Judul harus ringkas dan tidak menambah kata yang tidak penting.
- Paragraph pendukung maksimal mudah dipindai dalam 1–3 baris pada mobile.
- Label tidak boleh diposisikan sebagai judul panjang.
- Angka dan status penting sebaiknya mudah dipindai.
- Ukuran teks final membutuhkan pengukuran ulang pada implementasi.

## 4. Tombol

### Jenis
- **Primer:** satu aksi paling penting pada konteks.
- **Sekunder:** aksi alternatif atau pembatalan.
- **Tersier:** aksi teks atau navigasi kecil.
- **Destruktif:** tindakan penghapusan atau pembatalan permanen.
- **Ikon:** aksi kompak yang memiliki label aksesibel.

### Aturan
- Hindari dua tombol primer sejajar pada satu konteks.
- Tombol penuh 100% digunakan untuk CTA utama pada layout mobile jika memang relevan.
- Tinggi target sentuh yang kecil tidak boleh menjadi standar.
- Label tombol menggunakan kata kerja langsung.
- State fokus wajib jelas.
- State nonaktif harus dapat dibedakan secara visual dan tetap terbaca.

Nilai tinggi tombol, padding, dan radius masih mengikuti baseline implementasi dan menunggu persetujuan angka final.

## 5. Ikon

### Sumber
Bootstrap Icons digunakan pada implementasi saat ini. Migrasi atau konsolidasi ikon membutuhkan keputusan terpisah.

### Aturan
- Ikon mendukung makna, bukan menggantikan label pada aksi utama.
- Ukuran ikon harus mengikuti tingkat konteks.
- Ikon aktif dan nonaktif harus memiliki kontras yang jelas.
- Jangan memakai banyak ikon dekoratif dalam satu kartu.
- Ikon pada tombol navigasi wajib memiliki label teks.
- Aksi berbahaya tidak boleh menggunakan ikon saja tanpa alat bantu visual atau konfirmasi.

## 6. Radius

Penggunaan radius saat ini beragam dan perlu dikonsolidasi.

Prinsip:
- Elemen kendali memakai radius sedang.
- Kartu memakai radius sedang yang konsisten.
- Badge dan status memakai bentuk pil atau radius penuh.
- Elemen seperti avatar atau indikator dapat menggunakan lingkaran.
- Modal mengikuti keluarga radius kartu tetapi perlu mempertimbangkan elevasi.

Nilai piksel final tidak ditetapkan dalam dokumen ini tanpa persetujuan.

## 7. Border dan bayangan

- Border lembut digunakan untuk pemisahan dan batas input.
- Bayangan hanya dipakai untuk kartu yang membutuhkan elevasi.
- Hindari bayangan pada kartu yang hanya berfungsi sebagai kontainer informasi datar.
- Dialog dan drawer dapat memiliki shadow atau overlay yang lebih kuat.
- Permukaan aktif menggunakan border atau latar lembut sebagai state, bukan bayangan berlebihan.

## 8. Spacing

### Prinsip
- Gunakan kelompok jarak dekat untuk elemen yang berhubungan.
- Gunakan jarak lebih besar untuk memisahkan section.
- Jangan mengulang padding yang terlalu banyak pada nested card.
- Pertahankan padding konsisten pada komponen yang sejenis.
- Pada mobile, konten tidak boleh menempel ke tepi viewport.

Angka final spacing menunggu persetujuan. Nilai yang saat ini ada di kode disebut baseline implementasi, bukan keputusan final.

## 9. Header

### Header normal
- Menampilkan brand pada landing atau beranda.
- Menampilkan akses menu atau drawer.
- Tidak boleh terlalu tinggi.

### Header fokus
- Digunakan pada halaman tugas.
- Memiliki kembali, judul, dan menu.
- Bottom navigation disembunyikan pada mode fokus.
- Judul harus terpotong secara aman jika terlalu panjang.

## 10. Navigasi

### Bottom navigation
Lima item tetap dipertahankan:
1. Beranda
2. Survei Saya
3. Buat Survei
4. Master & Contoh
5. Akun Saya

### Drawer
- Memuat tindakan tambahan dan informasi.
- Tidak boleh menjadi duplikasi penuh bottom navigation.
- Harus memiliki state buka, tutup, dan backdrop.
- Harus dapat ditutup melalui tombol, overlay, atau perilaku yang sesuai.

Adaptasi desktop menggunakan bottom navigation atau sidebar menunggu keputusan persetujuan.

## 11. Kartu

### Jenis kartu
- Kartu ringkasan.
- Kartu aksi.
- Kartu proyek.
- Kartu template.
- Kartu status.
- Kartu respons.
- Kartu laporan.

### Aturan
- Judul selalu mendahului deskripsi.
- Aksi utama berada pada posisi yang konsisten.
- Seluruh kartu hanya dapat menjadi tautan jika perilakunya jelas.
- Informasi panjang tidak boleh dipaksa dalam kartu kecil.
- Card tidak boleh menjadi wadah bertumpuk berlebihan.
- Gunakan satu card utama dengan section datar di dalamnya bila nesting tidak memberi informasi baru.

## 12. Form

- Label selalu terlihat.
- Placeholder tidak menjadi pengganti label.
- Field harus memiliki state focus yang jelas.
- Bantuan ditampilkan dekat field.
- Pesan error menjelaskan cara memperbaiki.
- Field yang berhubungan dikelompokkan.
- Form panjang dibagi menjadi langkah atau section.
- Builder mengikuti pola satu tugas pada satu area, dengan preview tersedia jika diperlukan.

## 13. Modal dan dialog

- Gunakan untuk keputusan, informasi penting, atau konteks singkat.
- Judul ringkas.
- Deskripsi menjelaskan akibat atau tugas.
- Aksi primer tidak boleh ambigu.
- Aksi sekunder membatalkan atau menutup.
- Modal tidak boleh menjadi halaman yang terlalu panjang.
- Drawer berperilaku sebagai dialog terkontrol pada mobile.

## 14. Tab dan accordion

- Tab digunakan untuk section sejajar dalam satu proyek.
- Tab horizontal harus dapat discroll pada mobile.
- Tab aktif harus jelas melalui warna atau garis aktif.
- Accordion digunakan untuk progresif disclosure.
- Jangan membuka terlalu banyak accordion sekaligus.

## 15. Tabel

- Gunakan tabel untuk data yang benar-benar tabular.
- Header tetap mudah dipindai.
- Kolom tidak boleh dipadatkan hingga tidak terbaca.
- Pada mobile, gunakan wrapping, card, atau scroll horizontal yang aman.
- Filter dan pagination harus tetap dalam satu konteks.

## 16. Empty state

- Menjelaskan situasi saat ini.
- Menjelaskan tindakan berikutnya.
- Tidak boleh hanya menampilkan ikon.
- Jangan menampilkan data palsu sebagai pengganti data nyata.

## 17. Loading dan error

### Loading
- Gunakan skeleton atau pesan singkat jika proses diperkirakan singkat.
- Hindari spinner tanpa konteks pada proses panjang.
- Tetap tampilkan tindakan yang dapat dibatalkan jika relevan.

### Error
- Jelaskan apa yang terjadi.
- Jelaskan cara perbaikan.
- Hindari pesan teknis mentah sebagai pesan utama.
- Pesan yang tidak dapat diselesaikan harus menunjuk ke akun, koneksi, atau dukungan.

## 18. Laporan dan Report Designer

Komponen laporan harus membedakan:
- Data simulasi demo.
- Data respons produksi.
- Setting tampilan laporan.
- Angka terhitung.
- Narasi yang diedit pengguna.
- Interpretasi AI, jika tersedia.

Aturan visual:
- Tampilan desain tidak boleh mengubah angka atau statistik.
- Demo harus membawa badge dan disclaimer sintetik.
- Laporan produksi tidak boleh menampilkan disclaimer demo sebagai sumber.
- Preview dan ekspor harus menggunakan model data yang sama.
- Penyimpanan desain lokal dan penyimpanan online tidak boleh digambarkan sebagai perilaku yang sama.
