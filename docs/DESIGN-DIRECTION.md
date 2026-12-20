# Arahan Desain Survei App

## Status dokumen
- **Konsep disepakati:** Clean White SaaS — Typeform-inspired, Green Identity
- **Status:** Arahan desain untuk disusun menjadi keputusan komponen setelah review

## 1. Konsep utama

Survei App menggunakan arah visual **Clean White SaaS** dengan karakter:

- Putih dan abu-abu sangat muda mendominasi permukaan.
- Hijau `#176B55` menjadi warna identitas utama.
- Hierarki teks tegas namun bersahabat.
- Layout lega, sederhana, profesional, dan tidak ramai.
- Dashboard mengikuti kerapian dan efisiensi Linear.
- Builder mengikuti pengalaman fokus Typeform.
- Clean Sharp: radius sedang, border lembut, bayangan minimal.

## 2. Sumber referensi

### Referensi utama
Typeform menjadi acuan untuk:
- Cara membuat satu tugas terasa fokus.
- Penggunaan ruang kosong.
- Kejelasan satu aksi utama.
- Transisi yang ringan.
- Pengalaman form yang nyaman di desktop dan mobile.
- Bentuk tombol, field, dan pesan status yang tenang.

### Referensi sekunder
Linear menjadi acuan untuk:
- Efisiensi dashboard.
- Permukaan yang ringkas.
- Hierarki informasi yang cepat dipahami.
- Navigasi yang tidak membebani ruang kerja.

Stripe menjadi acuan untuk:
- Konsistensi komponen.
- Detail antarmuka yang presisi.
- Pemisahan informasi dan aksi.
- Perasaan terpercaya dan profesional.

Referensi digunakan sebagai pendekatan, bukan desain yang disalin mentah.

## 3. Identitas visual

### Warna
- Hijau identitas: `#176B55`.
- Mint lembut: `#E7F5EF` sebagai aksen dan permukaan aktif yang ringan.
- Putih sebagai latar utama.
- Abu-abu sangat muda sebagai latar sekunder dan pembatas.
- Warna biru, kuning, merah, dan hijau status digunakan hanya untuk tujuan semantik.

Mint tidak boleh memenuhi seluruh layar. Hijau identitas digunakan sebagai aksen aksi dan identitas; mint digunakan untuk state, latar pembuka yang singkat, atau pembeda konteks.

Warni biru tua yang masih terlihat pada implementasi saat ini adalah baseline lama. Penggantian menjadi hijau brand adalah arahan desain, tetapi nama, level, dan hubungan warna final membutuhkan persetujuan.

## 4. Karakter desain

### Yang harus terasa
- Tenang.
- Terstruktur.
- Profesional.
- Mudah dipahami.
- Ringkas.
- Humanis.
- Kritis terhadap data.
- Mendukung kerja akademik maupun bisnis.

### Yang harus dihindari
- Tampilan administrasi yang padat.
- Terlalu banyak kartu berwarna.
- Border, bayangan, dan radius yang berbeda-beda tanpa alasan.
- Tumpukan tombol utama pada satu area.
- Efek dekoratif berlebihan.
- Ilustrasi atau ikon yang mengganggu isi.
- Istilah akademik sebagai bahasa utama pada fungsi umum.

## 5. Prinsip estetika

### Putih dan permukaan muda
- Putih digunakan sebagai permukaan utama.
- Permukaan abu-abu sangat muda digunakan untuk pemisahan atau konteks sekunder.
- Warna identitas digunakan sebagai aksen dan penanda aksi, bukan latar seluruh halaman.

### Hierarki
- Satu judul utama mendominasi.
- Satu konteks pendukung menjelaskan halaman.
- Aksi utama jelas dan mudah ditemukan.
- Aksi sekunder tidak bersaing dengan aksi utama.
- Metadata dan status dibuat lebih kecil tetapi tetap terbaca.

### Ruang
- Layout dibuat lega.
- Jarak antarbagian harus membentuk kelompok informasi yang mudah dipindai.
- Ruang kosong tidak boleh dipakai sebagai pengganti struktur.
- Konten mobile tetap nyaman disentuh.

### Bentuk
- Radius yang dipakai sebagai keluarga visual yang konsisten.
- Kartu tidak harus selalu memiliki bayangan.
- Border lembut diprioritaskan untuk pemisahan.
- Bayangan digunakan untuk elevasi yang benar-benar dibutuhkan.

### Gerak
- Transisi pendek dan tenang.
- Tidak ada animasi dekoratif yang mengganggu pengisian data.
- Keterbukaan drawer, modal, dan accordion harus jelas.
- Focus state tidak boleh dihapus.

## 6. Hubungan desain dan referensi

| Area | Prinsip Typeform | Prinsip Linear | Arah Survei App |
|---|---|---|---|
| Landing | Satu pesan fokus | Ringkas | Pesan produktif, CTA jelas |
| Dashboard | Tidak relevan langsung | Kerapian dan efisiensi | Ringkas, tindakan berikutnya jelas |
| Builder | Tugas satu langkah | Struktur kerja jelas | Pengalaman bertahap dan fokus |
| Workspace | Konteks proyek jelas | Navigasi efisien | Tab dan ringkasan yang tidak penuh |
| Tabel dan laporan | Tidak dominan | Readability tinggi | Jelas, scanable, responsif |
| Mobile | Satu kolom | Tetap efisien | Mobile-first |

## 7. Kondisi aktual yang perlu dihadapi

- Warna utama aktual masih biru tua.
- Beberapa stylesheet menggunakan warna manual yang tidak mengikuti satu sistem.
- Ukuran radius, spacing, dan tinggi tombol belum konsisten.
- Bottom navigation aktual menempel pada layar mobile.
- Landing page desktop berada dalam container relatif sempit.
- Workspace proyek, respons, laporan, dan demo memiliki pola tersendiri.

## 8. Prinsip perubahan

Perubahan visual harus:
- Mempertahankan route dan struktur menu.
- Mempertahankan alur yang sudah tersedia.
- Mengurangi variasi visual yang tidak bermakna.
- Mengutamakan keterbacaan dan penyelesaian tugas.
- Meminimalkan perubahan sekaligus lintas banyak halaman.
- Memperjelas komponen bersama sebelum menata halaman.

## 9. Keputusan yang menunggu persetujuan

Dokumen ini belum menetapkan:
- Nilai final untuk semua spacing dan radius.
- Jumlah breakpoint final.
- Bentuk sidebar desktop.
- Perubahan bottom navigation menjadi navigasi desktop atau dipertahankan.
- Peran dan gaya warna AI.
- Gaya final logo dan ilustrasi.
- Skala tipografi final.
