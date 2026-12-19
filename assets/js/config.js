/* Publishable key Supabase bersifat publik. Jangan menaruh service-role key atau secret di sini. */
window.SURVEI_CONFIG = {
  appName: "Survei App",

  supabase: {
    url: "https://cfcsmrrgqjyssiptfwof.supabase.co",
    publishableKey: "sb_publishable_bpi6flOjkD1ZZTE56zAamw_82FUe7L9"
  },

  whatsapp: {
    number: "6281364300500", // format internasional tanpa "+"
    message: "Halo, saya ingin bertanya tentang Survei App. Mohon bantuannya, terima kasih."
  },

  routes: [
    { path: "", title: "Survei App", view: "landing" },
    { path: "beranda", label: "Beranda", title: "Beranda", desc: "Ringkasan survei dan akses cepat ke ruang kerjamu.", icon: "house", primary: true, view: "dashboard" },
    { path: "survei-saya", label: "Survei Saya", title: "Survei Saya", desc: "Lihat survei milik Anda dan organisasi.", icon: "folder", primary: true, view: "projects" },
    { path: "buat", label: "Buat Survei", title: "Buat Survei", desc: "Mulai menyusun survei.", icon: "plus", primary: true, view: "create" },
    { path: "contoh-survei", label: "Master & Contoh", title: "Master & Contoh", desc: "Pilih Master atau contoh survei sebagai dasar proyek.", icon: "book-open", primary: true, view: "examples" },
    { path: "akun", label: "Akun Saya", title: "Akun Saya", desc: "Kelola akun dan organisasi Anda.", icon: "user-round", primary: true, view: "account" },
    { path: "control-center", label: "Control Center", title: "Survei App Control Center", desc: "Pusat kendali konten dan konfigurasi aplikasi.", icon: "shield-lock", superAdminOnly: true, view: "master-admin" },
    { path: "analisis", label: "Analisis", title: "Analisis", desc: "Ringkasan dan analisis hasil survei.", icon: "chart-pie", view: "placeholder" },
    { path: "laporan", label: "Laporan", title: "Laporan", desc: "Susun hasil survei menjadi laporan.", icon: "file-text", view: "placeholder" },
    { path: "panduan-edukasi", label: "Panduan & Edukasi", title: "Panduan & Edukasi", icon: "book-open", view: "guide" },
    { path: "sebarkan-survei", label: "Bagikan Survei", title: "Bagikan Survei", desc: "Membagikan tautan dan mengumpulkan jawaban.", icon: "send", view: "placeholder" }
  ],

  projectSections: [
    { path: "ringkasan", label: "Ringkasan", title: "Ringkasan Proyek" },
    { path: "builder", label: "Builder", title: "Builder Survei" },
    { path: "publikasi", label: "Publikasi", title: "Publikasi Survei" },
    { path: "respons", label: "Respons", title: "Respons Survei" },
    { path: "analisis", label: "Analisis", title: "Analisis Survei" },
    { path: "laporan", label: "Laporan", title: "Laporan Survei" }
  ],

  aliases: {
    dasbor: "beranda",
    proyek: "survei-saya",
    "akun-saya": "akun",
    "buat-kuesioner": "buat",
    "olah-data": "analisis",
    "buat-laporan": "laporan",
    "generator-master": "control-center",
    "pengaturan-master-admin": "control-center"
  },

  // Menu samping. "info" = modal edukasi, "route" = pindah halaman, "whatsapp" = chat.
  menu: [
    { label: "Apa itu Survei App?", icon: "info", info: "Survei App membantu kamu membuat survei, mengumpulkan jawaban, dan menyusun hasilnya dalam satu tempat. Cocok untuk akademik, bisnis, dan organisasi." },
    { label: "Buat Pertanyaan", icon: "file-plus-2", info: "Punya ide tapi bingung mulai bertanya? Tulis apa yang ingin kamu ketahui, lalu susun pertanyaannya satu per satu. Nanti AI bisa bantu merapikan." },
    { label: "Bagikan Survei", icon: "send", info: "Terbitkan surveimu, salin tautannya, lalu kirim ke responden lewat WhatsApp atau media sosial." },
    { label: "Lihat & Olah Hasil", icon: "chart-column", info: "Pantau jawaban yang masuk dan lihat ringkasannya dalam tabel serta grafik. Nanti AI bisa bantu membaca hasilnya." },
    { label: "Susun Laporan", icon: "file-text", info: "Ubah hasil survei menjadi laporan yang rapi dan mudah dibaca. Nanti AI bisa bantu menuliskannya." },
    { label: "Hubungi Kami", icon: "message-circle", whatsapp: true }
  ]
};
