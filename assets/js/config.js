/* Konfigurasi aplikasi. JANGAN menaruh API key atau secret di sini: file ini bisa dibaca publik. */
window.SURVEI_CONFIG = {
  appName: "Survei App",

  whatsapp: {
    number: "6281364300500", // format internasional tanpa "+"
    message: "Halo, saya ingin bertanya tentang Survei App. Mohon bantuannya, terima kasih."
  },

  pages: {
    "buat": { title: "Buat Kuesioner" },
    "buat-kuesioner": { title: "Buat Kuesioner" },
    "panduan-edukasi": { title: "Panduan & Edukasi" },
    "dasbor": { title: "Dasbor", desc: "Tempat mengelola survei, hasil, dan laporanmu." },
    "sebarkan-survei": { title: "Bagikan Survei", desc: "Membagikan tautan dan mengumpulkan jawaban." },
    "olah-data": { title: "Lihat & Olah Hasil", desc: "Memeriksa jawaban dan melakukan analisis." },
    "buat-laporan": { title: "Susun Laporan", desc: "Menyusun hasil menjadi laporan." }
  },

  // Menu samping. "info" = modal edukasi, "route" = pindah halaman, "whatsapp" = chat.
  menu: [
    { label: "Apa itu Survei App?", icon: "info", info: "Survei App membantu kamu membuat survei, mengumpulkan jawaban, dan menyusun hasilnya dalam satu tempat. Cocok untuk akademik, bisnis, dan organisasi." },
    { label: "Buat Pertanyaan", icon: "file-plus-2", info: "Punya ide tapi bingung mulai bertanya? Tulis apa yang ingin kamu ketahui, lalu susun pertanyaannya satu per satu. Nanti AI bisa bantu merapikan." },
    { label: "Bagikan Survei", icon: "send", info: "Terbitkan surveimu, salin tautannya, lalu kirim ke responden lewat WhatsApp atau media sosial." },
    { label: "Lihat & Olah Hasil", icon: "chart-column", info: "Pantau jawaban yang masuk dan lihat ringkasannya dalam tabel serta grafik. Nanti AI bisa bantu membaca hasilnya." },
    { label: "Susun Laporan", icon: "file-text", info: "Ubah hasil survei menjadi laporan yang rapi dan mudah dibaca. Nanti AI bisa bantu menuliskannya." },
    { label: "Panduan & Edukasi", icon: "book-open", route: "panduan-edukasi" },
    { label: "Hubungi Kami", icon: "message-circle", whatsapp: true }
  ]
};
