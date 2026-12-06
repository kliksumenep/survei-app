/* ==========================================================================
   Konfigurasi & data contoh. Ubah isi aplikasi dari file ini.
   JANGAN menaruh API key atau secret apa pun di sini: file ini bisa dibaca publik.
   ========================================================================== */
window.SURVEI_CONFIG = {
  appName: "Survei App",

  whatsapp: {
    number: "6281364300500", // nomor sementara, format internasional tanpa "+"
    message: "Halo, saya ingin bertanya tentang Survei App. Mohon bantuannya, terima kasih."
  },

  // DATA CONTOH. Nantinya diganti data dari backend.
  sampleProjects: [
    { name: "Kepuasan Mahasiswa", type: "Survei", status: "Aktif", progress: 75, responses: 75, target: 100 }
  ],

  // DATA CONTOH aktivitas terbaru. Nantinya dari riwayat aktivitas proyek.
  sampleActivity: [
    { text: "Jawaban baru masuk", detail: "Kepuasan Mahasiswa", time: "Contoh" },
    { text: "Draf kuesioner disimpan", detail: "Kepuasan Mahasiswa", time: "Contoh" }
  ],

  // Halaman utama (bottom navigation dan kartu beranda)
  pages: {
    "proyek": { title: "Proyek", desc: "Daftar proyek penelitian dan surveimu." },
    "buat": { title: "Buat Survei", desc: "Buat kuesioner dan siapkan surveimu untuk dibagikan kepada responden." },
    "ai": { title: "AI Assistant", desc: "Bantuan untuk penelitianmu. Layanan AI belum terhubung." },
    "akun": { title: "Akun", desc: "Profil dan pengaturan akunmu. Fitur masuk belum tersedia." },
    "buat-kuesioner": { title: "Buat Kuesioner", desc: "Membuat pertanyaan untuk survei atau penelitian." },
    "sebarkan-survei": { title: "Sebarkan Survei", desc: "Membagikan tautan dan mengumpulkan jawaban." },
    "olah-data": { title: "Olah Data", desc: "Memeriksa jawaban dan melakukan analisis." },
    "buat-laporan": { title: "Buat Laporan", desc: "Menyusun hasil menjadi laporan." },
    "ruang-proyek": { title: "Ruang Proyek", desc: "Ringkasan dan pekerjaan di dalam satu proyek." },
    // Tujuan menu drawer
    "panduan-edukasi": { title: "Panduan & Edukasi", desc: "Belajar survei, dari dasar hingga laporan." },
    "pengaturan": { title: "Pengaturan", desc: "Atur preferensi aplikasimu." },
    "bantuan": { title: "Bantuan", desc: "Ada pertanyaan atau kendala? Hubungi kami." },
    "tentang": { title: "Tentang Survei App", desc: "Informasi tentang Survei App." }
  },

  // Halaman utama: navbar bawah tampil. Rute lain = Mode Fokus (navbar bawah disembunyikan,
  // header berisi panah kembali + judul).
  mainRoutes: ["beranda", "proyek", "ai", "akun"],

  // Drawer minimalis: 4 menu. Fitur operasional survei akan hidup di workspace proyek.
  // soon: true menampilkan penanda "Segera Hadir".
  drawer: [
    { route: "panduan-edukasi", label: "Panduan & Edukasi", icon: "book-open", soon: true },
    { route: "pengaturan", label: "Pengaturan", icon: "settings", soon: true },
    { route: "bantuan", label: "Bantuan", icon: "circle-help", soon: true },
    { route: "tentang", label: "Tentang Survei App", icon: "info", soon: true }
  ],

  // RUTE LAMA (dulu isi burger menu). Tidak tampil di drawer lagi, tetapi rutenya dipertahankan
  // agar tautan lama tidak 404 sampai fiturnya pindah ke workspace proyek. Item: [rute, label]
  legacyMenu: [
    { title: "Penelitian", icon: "flask-conical", items: [
      ["rencana-penelitian", "Rencana Penelitian"], ["variabel-indikator", "Variabel & Indikator"], ["metode-penelitian", "Metode Penelitian"] ] },
    { title: "Survei", icon: "clipboard-list", items: [
      ["buat-kuesioner", "Buat Kuesioner"], ["editor-pertanyaan", "Editor Pertanyaan"], ["perpustakaan-instrumen", "Perpustakaan Instrumen"] ] },
    { title: "Pengumpulan Data", icon: "send", items: [
      ["sebarkan-survei", "Sebarkan Survei"], ["pengisi-survei", "Pengisi Survei"], ["monitoring", "Monitoring"], ["enumerator", "Enumerator"] ] },
    { title: "Pengolahan Data", icon: "database", items: [
      ["periksa-jawaban", "Periksa Jawaban"], ["data-mentah", "Data Mentah"], ["data-bersih", "Data Bersih"] ] },
    { title: "Analisis", icon: "chart-pie", items: [
      ["statistik", "Statistik"], ["uji-validitas", "Uji Validitas"], ["uji-reliabilitas", "Uji Reliabilitas"], ["analisis-lanjutan", "Analisis Lanjutan"] ] },
    { title: "Laporan", icon: "file-text", items: [
      ["grafik-tabel", "Grafik dan Tabel"], ["interpretasi", "Interpretasi"], ["buat-laporan", "Buat Laporan"] ] },
    { title: "AI Assistant", icon: "sparkles", items: [
      ["asisten-penelitian", "Asisten Penelitian"], ["pemeriksa-pertanyaan", "Pemeriksa Pertanyaan"], ["bantuan-analisis", "Bantuan Analisis"] ] },
    { title: "Kolaborasi", icon: "users", items: [
      ["tim-penelitian", "Tim Penelitian"], ["dosen-pembimbing", "Dosen Pembimbing"], ["berbagi-proyek", "Berbagi Proyek"] ] },
    { title: "Pengaturan", icon: "settings", items: [
      ["profil", "Profil"], ["penyimpanan", "Penyimpanan"], ["sinkronisasi", "Sinkronisasi"], ["privasi", "Privasi"] ] }
  ]
};
