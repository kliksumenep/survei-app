# Survei App

**Dari Ide, Jadi Temuan.** Frontend awal: beranda, burger menu, navigasi bawah, dan halaman "Segera Hadir".
HTML, CSS, dan JavaScript vanilla. Tanpa framework, build step, atau backend.

## Struktur folder

```
survei-app/
├── index.html            Markup beranda, drawer, navigasi, sprite ikon
├── favicon.svg
├── assets/
│   ├── css/style.css     Design tokens (bagian atas) dan gaya komponen
│   ├── js/config.js      WhatsApp, data contoh, judul halaman, isi menu
│   ├── js/app.js         Router, drawer, active state, render
│   └── images/           logo.svg, hero.svg, og-image.png
├── .env.example          Placeholder nama variabel (belum dipakai)
├── .gitignore
├── .vercelignore         File yang tidak ikut di-deploy
└── README.md
```

`config.js` dipisah dari `app.js` agar nomor, data, dan menu bisa diubah tanpa menyentuh logika.

## Menjalankan lokal

Buka `index.html` langsung di browser, atau jalankan server kecil:

```bash
cd survei-app
python3 -m http.server 8000     # atau: npx serve .
```

Lalu buka http://localhost:8000. Di VS Code bisa juga memakai ekstensi Live Server.
Untuk tampilan HP: DevTools > Toggle device toolbar.

## Mengubah tampilan dan isi

| Yang diubah | Lokasi |
|---|---|
| Logo | `assets/images/logo.svg`, `favicon.svg`, dan buat ulang `og-image.png` (1200×630) |
| Warna, radius, spacing, ukuran tombol | `:root` di `assets/css/style.css` |
| Warna bilah browser | `meta name="theme-color"` di `index.html` |
| Font | `--font-family` di CSS dan tautan Google Fonts di `index.html` |
| Nomor dan pesan WhatsApp | `whatsapp` di `assets/js/config.js` |
| Proyek contoh | `sampleProjects` di `assets/js/config.js` |
| Menu drawer (4 menu), halaman, rute utama | `drawer`, `pages`, `mainRoutes` di `assets/js/config.js` (`legacyMenu` = rute lama yang dipertahankan) |

Ilustrasi `hero.svg` memakai warna tetap di dalam filenya.

## Push ke GitHub

Buat repository kosong di GitHub, lalu dari folder `survei-app`:

```bash
git init
git add .
git commit -m "Frontend awal Survei App"
git branch -M main
git remote add origin https://github.com/USERNAME/survei-app.git
git push -u origin main
```

## Vercel

Proyek Vercel **survei-app** (tim Klik Sumenep) sudah ada dan online di https://survei-app.vercel.app.
**Jangan membuat proyek baru.** Sambungkan repository ini ke proyek tersebut:

1. Buka proyek `survei-app` > **Settings > Git** > **Connect Git Repository** > GitHub > `survei-app`.
2. Pastikan Production Branch `main`, Framework Preset **Other**, Root Directory dibiarkan di root,
   Build Command dan Output Directory kosong.

Setelah tersambung, setiap push ke `main` di-deploy ke production.
`.vercelignore` mencegah `README.md`, `.env.example`, folder `Dokumen/`, dan folder `mockup/` ikut disajikan di website.

## Sebelum publik

- Ganti `DOMAIN-ANDA.example` di `index.html` (canonical, Open Graph, Twitter).
- Ubah `meta robots` dari `noindex, nofollow` menjadi `index, follow`.

## Yang masih placeholder

- Semua halaman modul berstatus **Segera Hadir**.
- Halaman Proyek hanya menampilkan data contoh dari `config.js`; progres 75% bukan data nyata.
- Belum ada login, database, penyimpanan, sinkronisasi, mode offline/PWA, atau integrasi AI.
- Domain, logo final, dan nomor WhatsApp masih sementara.

## Keamanan

Semua file frontend bisa dibaca publik. API key AI, Supabase service role, dan secret lain
hanya boleh disimpan di environment variables Vercel dan dipakai dari kode server-side.

## Selisih dengan Product Blueprint v1 (perlu diputuskan)

- Burger menu mengikuti daftar pada brief tahap pertama. Blueprint 7.2 punya item tambahan
  (Proyek Saya, Template, Perkiraan Responden, Tautan dan QR, Bantuan, dan lain-lain) serta
  istilah berbeda, misalnya "Cara Penelitian" (brief: "Metode Penelitian") dan
  "Pantau Jawaban" (brief: "Monitoring").
- Beranda mengikuti mockup. Blueprint 8.1 juga menyebut ringkasan jumlah proyek dan jawaban,
  aktivitas terbaru, dan status sinkronisasi; semuanya butuh data nyata.

## Kredit

Ikon: [Lucide](https://lucide.dev) (ISC). Font: Plus Jakarta Sans (SIL OFL).
