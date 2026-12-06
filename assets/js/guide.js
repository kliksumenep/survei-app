/* Panduan & Edukasi: materi ringkas, pencarian, dan jalur belajar prototype. */
(function () {
  "use strict";

  const categories = {
    akademik: {
      label: "Akademik",
      icon: "graduation-cap",
      description: "Untuk mahasiswa, dosen, guru, dan peneliti.",
      roles: ["Mahasiswa", "Dosen / Peneliti"],
      templateTitle: "Kerangka survei penelitian pendidikan",
      templateSummary: "Kerangka awal untuk menyusun survei pendidikan sesuai tujuan dan sasaran penelitian.",
      examples: {
        survey: "Mengenali pengalaman belajar yang ingin dipahami dalam penelitian pendidikan.",
        purpose: "Menentukan tujuan penelitian pendidikan dan karakteristik siswa, guru, atau pihak lain yang relevan.",
        questionnaire: "Menyusun pertanyaan yang diturunkan dari tujuan, variabel, dan indikator penelitian.",
        collection: "Memilih cara membagikan survei yang sesuai dengan sasaran penelitian.",
        analysis: "Memeriksa jawaban, lalu memilih analisis yang sesuai dengan pertanyaan dan rancangan penelitian.",
        report: "Menyajikan temuan penelitian secara runtut agar dapat ditinjau bersama pembimbing.",
        survei: "Mengumpulkan informasi dari siswa, guru, atau kelompok lain yang sesuai dengan tujuan penelitian.",
        kuesioner: "Menurunkan pertanyaan dari tujuan, variabel, dan indikator penelitian.",
        responden: "Menentukan siswa, guru, atau kelompok lain yang memiliki pengalaman terkait topik penelitian.",
        populasi: "Menjelaskan keseluruhan kelompok yang menjadi sasaran penelitian.",
        sampel: "Menjelaskan bagian dari populasi yang dipilih sesuai rancangan penelitian.",
        indikator: "Menjabarkan variabel penelitian menjadi aspek yang dapat ditanyakan atau diamati.",
        data: "Memeriksa jawaban penelitian sebelum dianalisis.",
        metode: "Memilih pendekatan yang sesuai dengan tujuan dan pertanyaan penelitian."
      }
    },
    bisnis: {
      label: "Bisnis",
      icon: "chart-column",
      description: "Untuk pemilik usaha, perusahaan, dan profesional.",
      roles: ["Pelaku Bisnis"],
      templateTitle: "Kerangka survei kepuasan pelanggan",
      templateSummary: "Kerangka awal untuk memahami pengalaman pelanggan terhadap produk atau layanan.",
      examples: {
        survey: "Memahami kebutuhan pelanggan sebelum memilih hal yang perlu ditanyakan.",
        purpose: "Menetapkan hal yang ingin diketahui dan kelompok pelanggan yang sesuai.",
        questionnaire: "Membuat pertanyaan yang jelas tentang pengalaman produk atau layanan.",
        collection: "Memilih tautan atau cara distribusi yang mudah dijangkau pelanggan.",
        analysis: "Merangkum jawaban dan memeriksa pola yang berkaitan dengan tujuan survei.",
        report: "Menyusun temuan menjadi ringkasan yang membantu evaluasi produk atau layanan.",
        survei: "Mengumpulkan informasi dari pelanggan yang pernah menggunakan produk atau layanan.",
        kuesioner: "Menyusun pertanyaan tentang pengalaman pelanggan terhadap produk atau layanan.",
        responden: "Menentukan pelanggan yang memiliki pengalaman dengan produk atau layanan yang ditinjau.",
        populasi: "Menjelaskan kelompok pelanggan yang menjadi sasaran survei.",
        sampel: "Menjelaskan pelanggan yang dipilih untuk memberikan jawaban sesuai rancangan survei.",
        indikator: "Menjabarkan aspek pengalaman pelanggan yang ingin ditinjau.",
        data: "Memeriksa jawaban pelanggan sebelum menyusun ringkasan temuan.",
        metode: "Memilih cara pengumpulan dan analisis yang sesuai dengan tujuan bisnis."
      }
    },
    organisasi: {
      label: "Organisasi",
      icon: "users",
      description: "Untuk lembaga, instansi, komunitas, dan organisasi.",
      roles: ["Pengelola Organisasi"],
      templateTitle: "Kerangka survei evaluasi program",
      templateSummary: "Kerangka awal untuk mengumpulkan masukan tentang program atau kegiatan organisasi.",
      examples: {
        survey: "Mengenali program, kegiatan, atau layanan yang perlu dipahami dari sudut pandang anggota atau penerima layanan.",
        purpose: "Menentukan tujuan evaluasi dan siapa yang memiliki pengalaman terkait program.",
        questionnaire: "Menyusun pertanyaan yang tidak menggiring dan sesuai dengan tujuan evaluasi.",
        collection: "Memilih cara membagikan survei yang sesuai dengan anggota atau penerima layanan.",
        analysis: "Memeriksa jawaban dan menyusun ringkasan sesuai tujuan evaluasi.",
        report: "Menyampaikan temuan agar dapat digunakan sebagai bahan peninjauan program.",
        survei: "Mengumpulkan masukan dari anggota atau penerima layanan yang terkait dengan program.",
        kuesioner: "Menyusun pertanyaan untuk memahami pengalaman anggota atau penerima layanan.",
        responden: "Menentukan anggota atau penerima layanan yang memiliki pengalaman terkait program.",
        populasi: "Menjelaskan keseluruhan kelompok anggota atau penerima layanan yang menjadi sasaran survei.",
        sampel: "Menjelaskan bagian dari kelompok sasaran yang dipilih sesuai rancangan survei.",
        indikator: "Menjabarkan aspek program atau layanan yang akan ditinjau.",
        data: "Memeriksa jawaban survei sebelum menyusun ringkasan evaluasi.",
        metode: "Memilih pendekatan pengumpulan dan analisis sesuai tujuan evaluasi."
      }
    }
  };

  const lessons = [
    {
      id: "survey",
      title: "Mengenal Survei",
      what: "Survei mengumpulkan informasi dengan mengajukan pertanyaan kepada sejumlah orang.",
      why: "Memahami tujuan sejak awal membantu menentukan siapa yang perlu ditanya dan informasi apa yang dibutuhkan.",
      actions: [
        "Tuliskan hal yang ingin diketahui.",
        "Pastikan survei sesuai dengan tujuan dan kebutuhanmu.",
        "Tentukan informasi yang benar-benar diperlukan."
      ],
      route: "buat-kuesioner",
      cta: "Lihat rute Buat Kuesioner",
      related: ["survei", "responden"]
    },
    {
      id: "purpose",
      title: "Menentukan Tujuan dan Responden",
      what: "Tujuan menjelaskan hal yang ingin diketahui. Responden adalah orang yang diminta memberikan jawaban.",
      why: "Tujuan dan sasaran responden menjadi dasar untuk memilih pertanyaan serta cara mengumpulkan jawaban.",
      actions: [
        "Rumuskan tujuan survei dalam kalimat yang jelas.",
        "Tentukan karakteristik orang yang jawabannya dibutuhkan.",
        "Tetapkan target responden sesuai kebutuhan survei."
      ],
      route: "buat-kuesioner",
      cta: "Lihat rute Buat Kuesioner",
      related: ["responden", "populasi", "sampel"]
    },
    {
      id: "questionnaire",
      title: "Menyusun Kuesioner",
      what: "Kuesioner berisi pertanyaan yang digunakan untuk mengumpulkan jawaban sesuai tujuan survei.",
      why: "Pertanyaan yang jelas dan tidak menggiring membantu responden memahami apa yang ditanyakan.",
      actions: [
        "Susun pertanyaan berdasarkan tujuan dan informasi yang diperlukan.",
        "Gunakan bahasa yang mudah dipahami dan satu maksud dalam satu pertanyaan.",
        "Periksa pertanyaan yang membingungkan, bermakna ganda, atau menggiring jawaban."
      ],
      route: "buat-kuesioner",
      cta: "Lihat rute Buat Kuesioner",
      related: ["kuesioner", "indikator"]
    },
    {
      id: "collection",
      title: "Memilih Alat dan Cara Mengumpulkan Jawaban",
      what: "Pengumpulan jawaban adalah proses membagikan survei dan menerima jawaban dari responden.",
      why: "Cara pengumpulan perlu sesuai dengan sasaran responden dan kebutuhan survei.",
      actions: [
        "Pilih cara membagikan survei yang dapat dijangkau responden.",
        "Siapkan tautan atau QR bila sesuai.",
        "Pantau jawaban yang masuk dan bandingkan dengan target."
      ],
      route: "sebarkan-survei",
      cta: "Lihat rute Sebarkan Survei",
      related: ["responden", "kuesioner"]
    },
    {
      id: "analysis",
      title: "Mengolah dan Menganalisis Hasil",
      what: "Pengolahan menyiapkan jawaban untuk ditinjau; analisis membantu memahami temuan berdasarkan data.",
      why: "Pemeriksaan membantu menemukan jawaban kosong, ganda, atau janggal sebelum hasil ditafsirkan.",
      actions: [
        "Periksa jawaban dan tandai hal yang perlu ditinjau.",
        "Jaga data mentah; catat alasan jika jawaban ditandai atau dikecualikan.",
        "Gunakan metode analisis yang didukung dan sesuai dengan tujuan."
      ],
      route: "olah-data",
      cta: "Lihat rute Olah Data",
      related: ["data", "metode"]
    },
    {
      id: "report",
      title: "Membuat Laporan",
      what: "Laporan menyusun temuan, tabel atau grafik, dan penjelasan agar hasil mudah ditinjau.",
      why: "Laporan menghubungkan hasil dengan tujuan survei dan membantu pembaca memahami temuan.",
      actions: [
        "Susun ringkasan dan hasil sesuai data yang sudah diperiksa.",
        "Periksa kembali angka, tabel, grafik, dan penjelasan.",
        "Pastikan setiap klaim dapat ditelusuri ke data atau hasil analisis."
      ],
      route: "buat-laporan",
      cta: "Lihat rute Buat Laporan",
      related: ["data", "metode"]
    }
  ];

  const basics = [
    {
      id: "basic-survey",
      title: "Apa itu survei?",
      summary: "Kenali tujuan survei dan kapan cara ini dapat digunakan.",
      what: "Survei mengumpulkan informasi dengan mengajukan pertanyaan kepada sejumlah orang.",
      why: "Memulai dari kebutuhan membantu memperjelas informasi apa yang ingin dikumpulkan.",
      actions: ["Tuliskan hal yang ingin diketahui.", "Pertimbangkan apakah jawaban dari orang yang dituju dapat membantu menjawab kebutuhan tersebut."],
      example: "Penelitian pendidikan, kepuasan pelanggan, atau evaluasi program merupakan konteks survei yang disebut dalam rancangan Survei App.",
      related: ["survei", "kuesioner"],
      scrollTarget: "guide-lessons"
    },
    {
      id: "basic-when",
      title: "Kapan survei diperlukan?",
      summary: "Pertimbangkan survei ketika perlu mengumpulkan jawaban dari orang yang terkait dengan suatu topik.",
      what: "Survei dapat dipertimbangkan saat informasi yang dibutuhkan berasal dari pengalaman, pendapat, kebutuhan, atau umpan balik orang yang menjadi sasaran.",
      why: "Memastikan kebutuhan informasi lebih dulu membantu memilih cara pengumpulan yang sesuai.",
      actions: ["Jelaskan informasi yang belum diketahui.", "Pastikan orang yang dituju dapat memberikan informasi tersebut.", "Tinjau apakah survei sesuai dengan tujuan dan sumber daya yang tersedia."],
      example: "Survei dapat digunakan untuk memahami pengalaman pelanggan, mengevaluasi program, atau mengumpulkan informasi dalam penelitian pendidikan.",
      related: ["survei", "responden"]
    },
    {
      id: "basic-difference",
      title: "Penelitian, survei, dan kuesioner",
      summary: "Pahami hubungan antara tujuan penelitian, cara mengumpulkan jawaban, dan daftar pertanyaan.",
      what: "Penelitian adalah kegiatan yang lebih luas untuk menjawab pertanyaan atau tujuan. Survei merupakan salah satu cara mengumpulkan informasi, sedangkan kuesioner adalah daftar pertanyaan yang dapat digunakan dalam survei.",
      why: "Membedakan ketiganya membantu memilih langkah dan alat yang tepat.",
      actions: ["Mulai dari tujuan atau pertanyaan yang ingin dijawab.", "Tentukan apakah survei sesuai sebagai cara pengumpulan informasi.", "Susun kuesioner bila pertanyaan tertulis diperlukan."],
      example: "Dalam penelitian pendidikan, tujuan penelitian menentukan informasi yang diperlukan; survei dapat mengumpulkannya dan kuesioner memuat pertanyaan untuk responden.",
      related: ["survei", "kuesioner", "responden"]
    },
    {
      id: "basic-purpose",
      title: "Tujuan dan manfaat",
      summary: "Tentukan keputusan atau pemahaman yang ingin dibantu oleh survei.",
      what: "Tujuan survei menjelaskan informasi yang ingin diketahui.",
      why: "Tujuan menjadi acuan saat menentukan responden, pertanyaan, cara mengumpulkan jawaban, dan bentuk hasil.",
      actions: ["Nyatakan tujuan dengan jelas.", "Periksa bahwa setiap pertanyaan mendukung tujuan tersebut."],
      example: "Survei evaluasi layanan dapat dimulai dengan menentukan aspek layanan yang ingin ditinjau.",
      related: ["responden", "kuesioner"],
      route: "buat-kuesioner",
      cta: "Lihat rute Buat Kuesioner"
    },
    {
      id: "basic-target",
      title: "Menentukan target responden",
      summary: "Kenali siapa yang perlu dimintai jawaban.",
      what: "Target responden adalah orang dengan karakteristik atau pengalaman yang sesuai dengan tujuan survei.",
      why: "Jawaban perlu berasal dari orang yang relevan dengan hal yang ingin dipahami.",
      actions: ["Jelaskan karakteristik responden.", "Tentukan target jumlah dan cakupan wilayah bila diperlukan."],
      example: "Evaluasi program dapat meminta masukan dari anggota atau penerima layanan yang terkait dengan program.",
      related: ["responden", "populasi", "sampel"]
    },
    {
      id: "basic-tools",
      title: "Alat dan cara mengumpulkan jawaban",
      summary: "Pertimbangkan kuesioner, tautan, QR, dan cara distribusi.",
      what: "Alat dan cara pengumpulan membantu menyampaikan pertanyaan kepada responden dan menerima jawabannya.",
      why: "Pilihan cara perlu disesuaikan dengan responden serta kebutuhan survei.",
      actions: ["Pilih alat yang mudah dijangkau responden.", "Tentukan cara membagikan survei.", "Sediakan instruksi pengisian yang jelas."],
      example: "Rancangan produk mencakup tautan survei, QR code, dan berbagi melalui kanal lain.",
      related: ["kuesioner", "responden"],
      route: "sebarkan-survei",
      cta: "Lihat rute Sebarkan Survei"
    },
    {
      id: "basic-results",
      title: "Memahami jawaban dan hasil",
      summary: "Ketahui bagaimana jawaban diperiksa, dianalisis, dan dilaporkan.",
      what: "Jawaban yang terkumpul dapat diperiksa, disiapkan untuk analisis, lalu dirangkum menjadi temuan dan laporan.",
      why: "Hasil perlu tetap terhubung ke data yang menjadi sumbernya.",
      actions: ["Periksa jawaban sebelum analisis.", "Tinjau metode dan hasil analisis.", "Pastikan isi laporan sesuai data."],
      example: "Rancangan Survei App menghubungkan jawaban, data, analisis, temuan, dan laporan dalam satu alur.",
      related: ["data", "metode"],
      route: "olah-data",
      cta: "Lihat rute Olah Data"
    },
    {
      id: "basic-privacy",
      title: "Menjaga privasi responden",
      summary: "Pertimbangkan informasi yang dikumpulkan dan siapa yang dapat melihatnya.",
      what: "Privasi berkaitan dengan perlindungan informasi responden dan pengaturan akses terhadap data.",
      why: "Jawaban responden perlu dikelola dengan hati-hati dan tujuan pengumpulan harus dipahami.",
      actions: ["Kumpulkan informasi sesuai kebutuhan.", "Jelaskan tujuan survei dan cara jawaban digunakan.", "Batasi akses dan lindungi data."],
      example: "Blueprint menekankan perlindungan data responden, kontrol akses, dan kebijakan retensi yang jelas.",
      related: ["responden"]
    }
  ];

  const glossary = [
    {
      id: "survei",
      term: "Survei",
      definition: "Cara mengumpulkan informasi dengan mengajukan pertanyaan kepada sejumlah orang.",
      related: ["kuesioner", "responden"],
      searches: ["penelitian", "pengumpulan jawaban"],
      route: "buat-kuesioner"
    },
    {
      id: "kuesioner",
      term: "Kuesioner",
      definition: "Daftar pertanyaan yang disusun untuk mengumpulkan jawaban sesuai tujuan survei.",
      related: ["survei", "indikator"],
      searches: ["pertanyaan", "instrumen"],
      route: "buat-kuesioner"
    },
    {
      id: "responden",
      term: "Responden / Pengisi Survei",
      definition: "Orang yang diminta dan memberikan jawaban dalam survei.",
      related: ["populasi", "sampel"],
      searches: ["pengisi survei", "target"],
      route: "sebarkan-survei"
    },
    {
      id: "populasi",
      term: "Populasi",
      definition: "Keseluruhan kelompok yang menjadi sasaran penelitian atau survei.",
      related: ["sampel", "responden"],
      searches: ["target responden"],
      route: "buat-kuesioner"
    },
    {
      id: "sampel",
      term: "Sampel",
      definition: "Sebagian anggota populasi yang dipilih untuk memberikan data sesuai rancangan penelitian.",
      related: ["populasi", "responden"],
      searches: ["target responden"],
      route: "buat-kuesioner"
    },
    {
      id: "indikator",
      term: "Indikator",
      definition: "Aspek yang digunakan untuk menjabarkan atau mengamati suatu variabel penelitian.",
      related: ["kuesioner", "metode"],
      searches: ["variabel", "pertanyaan"]
    },
    {
      id: "data",
      term: "Data mentah dan data bersih",
      definition: "Data mentah adalah jawaban asli; data bersih adalah data yang sudah diperiksa dan dirapikan untuk analisis.",
      related: ["metode", "responden"],
      searches: ["jawaban", "analisis"],
      route: "olah-data"
    },
    {
      id: "metode",
      term: "Metode penelitian",
      definition: "Cara atau pendekatan yang digunakan untuk menjawab tujuan dan pertanyaan penelitian.",
      related: ["populasi", "kuesioner"],
      searches: ["cara penelitian", "analisis", "statistik"],
      route: "olah-data"
    }
  ];

  const needs = [
    { id: "start", label: "Memulai penelitian", lessons: ["survey", "purpose"] },
    { id: "questions", label: "Membuat kuesioner", lessons: ["questionnaire"] },
    { id: "instrument", label: "Menguji instrumen", lessons: ["questionnaire"] },
    { id: "distribution", label: "Menyebarkan survei", lessons: ["collection"] },
    { id: "results", label: "Mengolah hasil", lessons: ["analysis"] },
    { id: "report", label: "Membuat laporan", lessons: ["report"] }
  ];

  const state = {
    category: "akademik",
    role: "",
    mode: "",
    need: "",
    articleId: "",
    returnFocus: null,
    root: null
  };

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "\"": "&quot;",
      "'": "&#39;"
    })[character]);
  }

  function icon(name, className) {
    return '<svg class="icon ' + (className || "") + '" aria-hidden="true"><use href="#i-' + name + '"></use></svg>';
  }

  function getCategoryArticles(categoryId) {
    const category = categories[categoryId];
    const lessonArticles = lessons.map((lesson) => ({
      id: "lesson-" + categoryId + "-" + lesson.id,
      categoryId,
      type: "Panduan dan Alur",
      title: lesson.title,
      summary: lesson.what,
      what: lesson.what,
      why: lesson.why,
      actions: lesson.actions,
      example: category.examples[lesson.id],
      related: lesson.related,
      route: lesson.route,
      cta: lesson.cta,
      searchTerms: [category.label, "panduan", "alur", lesson.title]
    }));

    const template = {
      id: "template-" + categoryId,
      categoryId,
      type: "Contoh dan Template",
      title: category.templateTitle,
      summary: category.templateSummary,
      what: "Kerangka ini membantu merapikan tujuan, target, pertanyaan, cara pengumpulan, dan rencana penggunaan hasil.",
      why: "Format awal dapat disesuaikan sebelum dipakai; kerangka ini bukan instrumen tervalidasi.",
      actions: [
        "Tujuan survei: [tuliskan hal yang ingin diketahui].",
        "Target responden: [jelaskan karakteristik orang yang dituju].",
        "Pertanyaan: [susun berdasarkan tujuan dan informasi yang diperlukan].",
        "Cara pengumpulan: [tentukan kanal yang sesuai, misalnya tautan atau QR].",
        "Penggunaan hasil: [jelaskan bagaimana jawaban akan diperiksa, dianalisis, dan dilaporkan]."
      ],
      example: category.templateSummary,
      related: ["survei", "responden", "kuesioner"],
      route: "buat-kuesioner",
      cta: "Lihat rute Buat Kuesioner",
      searchTerms: [category.label, "template", "contoh", category.templateTitle]
    };

    const glossaryArticles = glossary.map((entry) => ({
      id: "term-" + categoryId + "-" + entry.id,
      categoryId,
      type: "Pengetahuan dan Istilah",
      title: entry.term,
      summary: entry.definition,
      what: entry.definition,
      why: "Memahami istilah membantu pengguna mengikuti tahapan survei dan menyampaikan kebutuhan dengan lebih jelas.",
      actions: ["Hubungkan istilah dengan tujuan survei.", "Periksa kembali cara istilah digunakan dalam konteks penelitianmu."],
      example: category.examples[entry.id] || category.description,
      related: entry.related,
      route: entry.route || null,
      cta: entry.route ? "Lihat fitur terkait" : "",
      searchTerms: [category.label].concat(entry.searches)
    }));

    return lessonArticles.concat(template, glossaryArticles);
  }

  function getSearchIndex() {
    const common = basics.map((entry) => ({
      ...entry,
      categoryId: "",
      type: "Dasar-Dasar Survei",
      summary: entry.summary,
      searchTerms: [entry.title, "dasar dasar survei"]
    }));
    return common.concat(
      Object.keys(categories).reduce((all, categoryId) => all.concat(getCategoryArticles(categoryId)), [])
    );
  }

  function findArticle(id) {
    return getSearchIndex().find((article) => article.id === id);
  }

  function categoryLabel(categoryId) {
    return categoryId && categories[categoryId] ? categories[categoryId].label : "Dasar-Dasar Survei";
  }

  function renderTabs() {
    const tabs = Object.keys(categories).map((categoryId) => {
      const category = categories[categoryId];
      const selected = categoryId === state.category;
      return '<button class="guide-tab" id="guide-tab-' + categoryId + '" type="button" role="tab" ' +
        'aria-selected="' + selected + '" aria-controls="guide-category-panel" tabindex="' + (selected ? "0" : "-1") + '" ' +
        'data-category="' + categoryId + '">' + icon(category.icon, "guide-tab__icon") +
        '<span>' + escapeHtml(category.label) + '</span></button>';
    }).join("");
    state.root.querySelector("#guide-tabs").innerHTML = tabs;
    state.root.querySelector("#guide-category-panel").setAttribute("aria-labelledby", "guide-tab-" + state.category);
  }

  function renderBasics() {
    const target = state.root.querySelector("#guide-basics-list");
    target.innerHTML = basics.map((entry) =>
      '<button class="guide-basic-card" type="button" data-open-article="' + entry.id + '">' +
      '<span class="guide-basic-card__title">' + escapeHtml(entry.title) + '</span>' +
      '<span class="guide-basic-card__summary">' + escapeHtml(entry.summary) + '</span>' +
      '<span class="guide-basic-card__more">Baca ringkasan ' + icon("chevron-right", "icon--sm") + '</span></button>'
    ).join("");
  }

  function renderJourney() {
    const category = categories[state.category];
    const roleButtons = category.roles.map((role) =>
      '<button class="guide-choice' + (state.role === role ? " is-selected" : "") + '" type="button" ' +
      'aria-pressed="' + (state.role === role) + '" data-role="' + escapeHtml(role) + '">' + escapeHtml(role) + '</button>'
    ).join("");
    const disabled = !state.role;
    const modes = [
      ["from-start", "Belajar dari awal", "Ikuti tahapan survei secara berurutan."],
      ["direct", "Langsung ke kebutuhan", "Pilih tahap yang sedang kamu perlukan."]
    ].map(([mode, label, description]) =>
      '<button class="guide-mode' + (state.mode === mode ? " is-selected" : "") + '" type="button" ' +
      'aria-pressed="' + (state.mode === mode) + '" data-mode="' + mode + '"' + (disabled ? " disabled" : "") + '>' +
      '<span class="guide-mode__title">' + escapeHtml(label) + '</span><span class="guide-mode__description">' +
      escapeHtml(description) + '</span></button>'
    ).join("");

    const needButtons = state.mode === "direct" ? '<div class="guide-needs" role="group" aria-label="Pilih kebutuhan">' +
      needs.map((need) => '<button class="guide-choice' + (state.need === need.id ? " is-selected" : "") +
        '" type="button" aria-pressed="' + (state.need === need.id) + '" data-need="' + need.id + '">' +
        escapeHtml(need.label) + '</button>').join("") + '</div>' : "";

    let path = "";
    if (!state.role) {
      path = '<p class="guide-hint">Pilih peran untuk menyesuaikan jalur belajar.</p>';
    } else if (!state.mode) {
      path = '<p class="guide-hint">Pilih salah satu cara belajar untuk melihat tahap yang sesuai.</p>';
    } else if (state.mode === "from-start") {
      path = '<ol class="guide-path">' + lessons.map((lesson, index) =>
        '<li><button type="button" class="guide-path__step" data-open-lesson="' + lesson.id + '">' +
        '<span class="guide-path__number">' + (index + 1) + '</span><span>' + escapeHtml(lesson.title) + '</span>' +
        icon("chevron-right", "icon--sm") + '</button></li>'
      ).join("") + '</ol>';
    } else if (state.need) {
      const selectedNeed = needs.find((need) => need.id === state.need);
      const pathLessons = lessons.filter((lesson) => selectedNeed.lessons.includes(lesson.id));
      path = '<p class="guide-hint">Jalur untuk ' + escapeHtml(state.role) + ': <strong>' +
        escapeHtml(selectedNeed.label) + '</strong>.</p><ol class="guide-path">' + pathLessons.map((lesson, index) =>
        '<li><button type="button" class="guide-path__step" data-open-lesson="' + lesson.id + '">' +
        '<span class="guide-path__number">' + (index + 1) + '</span><span>' + escapeHtml(lesson.title) + '</span>' +
        icon("chevron-right", "icon--sm") + '</button></li>'
      ).join("") + '</ol>';
    } else {
      path = '<p class="guide-hint">Pilih kebutuhan untuk menampilkan materi yang relevan.</p>';
    }

    state.root.querySelector("#guide-journey").innerHTML =
      '<section class="guide-journey" aria-labelledby="guide-journey-title">' +
      '<div class="guide-section-heading"><div><h3 id="guide-journey-title">Pilih Jalur Belajar</h3>' +
      '<p>Sesuai kategori ' + escapeHtml(category.label) + '.</p></div></div>' +
      '<fieldset class="guide-fieldset"><legend>Peran yang paling sesuai</legend>' +
      '<div class="guide-choice-list">' + roleButtons + '</div></fieldset>' +
      '<fieldset class="guide-fieldset"><legend>Cara belajar</legend><div class="guide-mode-list">' + modes + '</div></fieldset>' +
      needButtons + '<div class="guide-journey__path">' + path + '</div></section>';
  }

  function renderLessons(openId) {
    const list = state.root.querySelector("#guide-lessons");
    let visibleLessons = lessons;
    if (state.mode === "direct") {
      const selectedNeed = needs.find((need) => need.id === state.need);
      visibleLessons = selectedNeed ? lessons.filter((lesson) => selectedNeed.lessons.includes(lesson.id)) : [];
    }

    if (!visibleLessons.length) {
      list.innerHTML = '<p class="guide-empty">Pilih satu kebutuhan di atas untuk melihat panduannya.</p>';
      return;
    }

    const autoOpen = openId || (state.mode === "from-start" ? "survey" : "");
    list.innerHTML = visibleLessons.map((lesson) => {
      const articleId = "lesson-" + state.category + "-" + lesson.id;
      const article = findArticle(articleId);
      const expanded = lesson.id === autoOpen;
      return '<article class="guide-accordion"><h4 class="guide-accordion__heading">' +
        '<button class="guide-accordion__trigger" id="guide-trigger-' + lesson.id + '" type="button" ' +
        'aria-expanded="' + expanded + '" aria-controls="guide-panel-' + lesson.id + '" data-accordion="' + lesson.id + '">' +
        '<span class="guide-accordion__number">' + (lessons.indexOf(lesson) + 1) + '</span>' +
        '<span>' + escapeHtml(lesson.title) + '</span>' + icon("chevron-right", "guide-accordion__chevron") + '</button></h4>' +
        '<div class="guide-accordion__panel" id="guide-panel-' + lesson.id + '" role="region" aria-labelledby="guide-trigger-' +
        lesson.id + '"' + (expanded ? "" : " hidden") + '>' +
        '<p><strong>Apa itu?</strong> ' + escapeHtml(lesson.what) + '</p>' +
        '<p><strong>Mengapa penting?</strong> ' + escapeHtml(lesson.why) + '</p>' +
        '<div><strong>Apa yang dilakukan?</strong><ul>' + lesson.actions.map((action) => '<li>' + escapeHtml(action) + '</li>').join("") + '</ul></div>' +
        '<p class="guide-example"><strong>Contoh ' + escapeHtml(state.category) + ':</strong> ' +
        escapeHtml(categories[state.category].examples[lesson.id]) + '</p>' +
        '<div class="guide-accordion__footer"><button class="guide-text-button" type="button" data-open-article="' +
        article.id + '">Baca panduan lengkap</button>' + renderCta(lesson.route, lesson.cta) + '</div></div></article>';
    }).join("");
  }

  function renderCta(route, label) {
    if (!route) {
      return '<button class="guide-cta guide-cta--secondary" type="button" data-scroll="guide-basics">' +
        escapeHtml(label) + '</button>';
    }
    return '<a class="guide-cta" href="#/' + route + '">' + escapeHtml(label) +
      '<span class="badge badge--soon">Segera Hadir</span></a>';
  }

  function renderCategoryContent() {
    const category = categories[state.category];
    state.root.querySelector("#guide-category-panel").innerHTML =
      '<div class="guide-category-intro"><h2>' + escapeHtml(category.label) + '</h2><p>' +
      escapeHtml(category.description) + '</p></div>' +
      '<div id="guide-journey"></div>' +
      '<section class="guide-content-section" aria-labelledby="guide-lessons-heading">' +
      '<div class="guide-section-heading"><div><h3 id="guide-lessons-heading">Panduan dan Alur</h3>' +
      '<p>Enam tahap umum survei. Buka satu materi untuk membaca penjelasannya.</p></div></div>' +
      '<div class="guide-lessons" id="guide-lessons"></div></section>' +
      '<section class="guide-content-section" aria-labelledby="guide-template-heading">' +
      '<div class="guide-section-heading"><div><h3 id="guide-template-heading">Contoh dan Template</h3>' +
      '<p>Kerangka awal untuk disesuaikan dengan tujuan dan responden.</p></div></div>' +
      '<button class="guide-template-card" type="button" data-open-article="template-' + state.category + '">' +
      '<span class="guide-template-card__icon">' + icon("clipboard-list", "icon--sm") + '</span><span><strong>' +
      escapeHtml(category.templateTitle) + '</strong><span>' + escapeHtml(category.templateSummary) +
      '</span></span>' + icon("chevron-right", "icon--sm") + '</button></section>' +
      '<section class="guide-content-section" aria-labelledby="guide-glossary-heading">' +
      '<div class="guide-section-heading"><div><h3 id="guide-glossary-heading">Pengetahuan dan Istilah</h3>' +
      '<p>Istilah survei dengan contoh sesuai kategori.</p></div></div>' +
      '<div class="guide-glossary">' + glossary.map((entry) =>
        '<button class="guide-term-card" type="button" data-open-article="term-' + state.category + '-' + entry.id + '">' +
        '<strong>' + escapeHtml(entry.term) + '</strong><span>' + escapeHtml(entry.definition) + '</span>' +
        '<span class="guide-term-card__more">Baca istilah ' + icon("chevron-right", "icon--sm") + '</span></button>'
      ).join("") + '</div></section>';
    renderJourney();
    renderLessons();
  }

  function renderSearch(query) {
    const resultsRegion = state.root.querySelector("#guide-search-results");
    const mainContent = state.root.querySelector("#guide-main-content");
    const normalized = query.trim().toLocaleLowerCase("id");
    if (!normalized) {
      resultsRegion.hidden = true;
      mainContent.hidden = false;
      resultsRegion.innerHTML = "";
      return;
    }
    const results = getSearchIndex().filter((article) => {
      const haystack = [
        article.title,
        article.summary,
        article.what,
        article.why,
        article.example,
        article.type,
        categoryLabel(article.categoryId),
        (article.actions || []).join(" "),
        (article.searchTerms || []).join(" ")
      ].join(" ").toLocaleLowerCase("id");
      return haystack.includes(normalized);
    });

    mainContent.hidden = true;
    resultsRegion.hidden = false;
    resultsRegion.innerHTML = '<div class="guide-section-heading"><div><h2>Hasil pencarian</h2><p>' +
      results.length + ' hasil untuk “' + escapeHtml(query.trim()) + '”.</p></div></div>' +
      (results.length ? '<ul class="guide-search-list">' + results.map((article) =>
        '<li><button class="guide-search-result" type="button" data-open-article="' + article.id + '">' +
        '<span class="guide-search-result__type">' + escapeHtml(article.type) + ' · ' +
        escapeHtml(categoryLabel(article.categoryId)) + '</span><strong>' + escapeHtml(article.title) +
        '</strong><span>' + escapeHtml(article.summary) + '</span></button></li>'
      ).join("") + '</ul>' : '<p class="guide-empty">Belum ada materi yang cocok. Coba kata lain.</p>');
  }

  function renderArticle(article) {
    const articleView = state.root.querySelector("#guide-article");
    const mainContent = state.root.querySelector("#guide-main-content");
    const resultsRegion = state.root.querySelector("#guide-search-results");
    const related = (article.related || []).map((termId) => {
      const term = glossary.find((entry) => entry.id === termId);
      if (!term) return "";
      return '<button class="guide-related-term" type="button" data-open-article="term-' +
        (article.categoryId || state.category) + '-' + term.id + '">' + escapeHtml(term.term) + '</button>';
    }).join("");
    const templateNote = article.type === "Contoh dan Template"
      ? '<p class="guide-template-note">Kerangka ini merupakan titik awal untuk disesuaikan, bukan instrumen tervalidasi.</p>'
      : "";

    articleView.innerHTML =
      '<button class="guide-back-link" type="button" data-article-back>' + icon("arrow-left", "icon--sm") +
      'Kembali ke Panduan</button><article class="guide-article">' +
      '<p class="guide-article__eyebrow">' + escapeHtml(article.type) + ' · ' +
      escapeHtml(categoryLabel(article.categoryId)) + '</p>' +
      '<h1 id="guide-article-title" tabindex="-1">' + escapeHtml(article.title) + '</h1>' +
      '<p class="guide-article__summary">' + escapeHtml(article.summary) + '</p>' +
      '<section><h2>Apa itu?</h2><p>' + escapeHtml(article.what || article.summary) + '</p></section>' +
      '<section><h2>Mengapa penting?</h2><p>' + escapeHtml(article.why || "Bagian ini membantu menghubungkan materi dengan tujuan survei.") + '</p></section>' +
      '<section><h2>Apa yang dilakukan?</h2><ul>' + (article.actions || []).map((action) => '<li>' + escapeHtml(action) + '</li>').join("") + '</ul></section>' +
      '<section class="guide-article__example"><h2>Contoh penerapan</h2><p>' + escapeHtml(article.example || "") + '</p></section>' +
      (article.templateOutline ? '<section><h2>Kerangka yang dapat disesuaikan</h2><ol>' +
        article.templateOutline.map((item) => '<li>' + escapeHtml(item) + '</li>').join("") + '</ol></section>' : "") +
      templateNote +
      (related ? '<section><h2>Istilah terkait</h2><div class="guide-related-list">' + related + '</div></section>' : "") +
      '<section class="guide-article__action"><h2>Fitur Survei App terkait</h2>' +
      (article.route ? '<p>Rute ini tersedia, tetapi fiturnya masih berstatus Segera Hadir.</p>' + renderCta(article.route, article.cta || "Buka fitur terkait") :
        '<p>Gunakan materi ini sebagai panduan belajar. Rute fitur khusus untuk topik ini belum tersedia.</p>') +
      '</section></article>';
    mainContent.hidden = true;
    resultsRegion.hidden = true;
    articleView.hidden = false;
    articleView.querySelector("#guide-article-title").focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function openArticle(id, trigger) {
    const article = findArticle(id);
    if (!article) return;
    state.returnFocus = trigger;
    state.articleId = id;
    if (article.categoryId && article.categoryId !== state.category) {
      state.category = article.categoryId;
      state.role = "";
      state.mode = "";
      state.need = "";
      renderTabs();
      renderCategoryContent();
    }
    renderArticle(article);
  }

  function closeArticle() {
    state.articleId = "";
    const articleView = state.root.querySelector("#guide-article");
    const searchQuery = state.root.querySelector("#guide-search").value;
    const returnArticleId = state.returnFocus && state.returnFocus.dataset.openArticle;
    articleView.hidden = true;
    renderSearch(searchQuery);
    if (!searchQuery.trim()) state.root.querySelector("#guide-main-content").hidden = false;
    const replacement = returnArticleId
      ? state.root.querySelector('[data-open-article="' + returnArticleId + '"]')
      : null;
    const target = state.returnFocus && state.returnFocus.isConnected
      ? state.returnFocus
      : replacement || (searchQuery.trim() ? state.root.querySelector("#guide-search") : state.root.querySelector("#guide-title"));
    target.focus({ preventScroll: true });
    state.returnFocus = null;
  }

  function selectCategory(categoryId) {
    if (!categories[categoryId]) return;
    state.category = categoryId;
    state.role = "";
    state.mode = "";
    state.need = "";
    renderTabs();
    renderCategoryContent();
  }

  function openAccordion(openId) {
    const triggers = state.root.querySelectorAll("[data-accordion]");
    triggers.forEach((trigger) => {
      const expanded = trigger.dataset.accordion === openId;
      trigger.setAttribute("aria-expanded", String(expanded));
      state.root.querySelector("#guide-panel-" + trigger.dataset.accordion).hidden = !expanded;
    });
  }

  function setAccordion(openId) {
    const trigger = state.root.querySelector('[data-accordion="' + openId + '"]');
    openAccordion(trigger.getAttribute("aria-expanded") === "true" ? "" : openId);
  }

  function onClick(event) {
    const target = event.target.closest("button");
    if (!target || !state.root.contains(target)) return;

    if (target.dataset.category) {
      selectCategory(target.dataset.category);
    } else if (target.dataset.role) {
      state.role = target.dataset.role;
      state.mode = "";
      state.need = "";
      renderJourney();
      renderLessons();
    } else if (target.dataset.mode) {
      if (!state.role) return;
      state.mode = target.dataset.mode;
      state.need = "";
      renderJourney();
      renderLessons(target.dataset.mode === "from-start" ? "survey" : "");
    } else if (target.dataset.need) {
      state.need = target.dataset.need;
      const selectedNeed = needs.find((need) => need.id === state.need);
      renderJourney();
      renderLessons(selectedNeed.lessons[0]);
    } else if (target.dataset.accordion) {
      setAccordion(target.dataset.accordion);
    } else if (target.dataset.openLesson) {
      openAccordion(target.dataset.openLesson);
      const panel = state.root.querySelector("#guide-panel-" + target.dataset.openLesson);
      if (panel) panel.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (target.dataset.openArticle) {
      openArticle(target.dataset.openArticle, target);
    } else if (target.hasAttribute("data-article-back")) {
      closeArticle();
    } else if (target.dataset.scroll) {
      const section = state.root.querySelector("#" + target.dataset.scroll);
      if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function onKeydown(event) {
    const tab = event.target.closest('[role="tab"][data-category]');
    if (!tab) return;
    const ids = Object.keys(categories);
    const current = ids.indexOf(tab.dataset.category);
    let next = current;
    if (event.key === "ArrowRight") next = (current + 1) % ids.length;
    else if (event.key === "ArrowLeft") next = (current - 1 + ids.length) % ids.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = ids.length - 1;
    else return;
    event.preventDefault();
    selectCategory(ids[next]);
    state.root.querySelector('[data-category="' + ids[next] + '"]').focus();
  }

  function mount(root) {
    state.root = root;
    root.innerHTML =
      '<header class="guide-header"><p class="guide-header__eyebrow">Panduan & Edukasi</p>' +
      '<h1 id="guide-title" tabindex="-1">Belajar Survei, dari Dasar hingga Laporan</h1>' +
      '<p>Pelajari cara menyusun, melakukan, dan menganalisis survei untuk berbagai kebutuhan. ' +
      'Temukan panduan, metode, contoh, dan template yang bisa kamu terapkan.</p></header>' +
      '<div class="guide-search"><label for="guide-search">Cari panduan, istilah, atau contoh survei</label>' +
      '<div class="guide-search__field">' + icon("search", "icon--sm") +
      '<input id="guide-search" type="search" autocomplete="off" placeholder="Cari panduan, istilah, metode, atau template..."></div></div>' +
      '<section class="guide-search-results" id="guide-search-results" aria-live="polite" hidden></section>' +
      '<div id="guide-main-content">' +
      '<section class="guide-basics" id="guide-basics" aria-labelledby="guide-basics-title">' +
      '<div class="guide-section-heading"><div><h2 id="guide-basics-title">Dasar-Dasar Survei</h2>' +
      '<p>Konsep umum yang membantu sebelum menyusun dan menjalankan survei.</p></div></div>' +
      '<div class="guide-basics-list" id="guide-basics-list"></div></section>' +
      '<section class="guide-category-section" aria-labelledby="guide-category-title">' +
      '<div class="guide-section-heading"><div><h2 id="guide-category-title">Pilih Kategori</h2>' +
      '<p>Temukan contoh dan panduan yang sesuai dengan kebutuhanmu.</p></div></div>' +
      '<div class="guide-tabs" id="guide-tabs" role="tablist" aria-label="Kategori panduan"></div>' +
      '<div class="guide-category-panel" id="guide-category-panel" role="tabpanel"></div></section>' +
      '<aside class="guide-tip"><strong>Tips</strong><p>Pilih tujuan dan responden terlebih dahulu. Materi ini adalah panduan awal; tinjau kembali metode dan hasil sesuai kebutuhan penelitianmu.</p></aside>' +
      '</div><section class="guide-article-view" id="guide-article" hidden></section>';

    renderBasics();
    renderTabs();
    renderCategoryContent();
    root.addEventListener("click", onClick);
    root.addEventListener("keydown", onKeydown);
    root.querySelector("#guide-search").addEventListener("input", (event) => renderSearch(event.target.value));
  }

  window.SURVEI_GUIDE = {
    mount,
    focusTarget() {
      if (state.articleId) return state.root.querySelector("#guide-article-title");
      if (state.root.querySelector("#guide-search").value.trim()) return state.root.querySelector("#guide-search");
      return state.root.querySelector("#guide-title");
    }
  };
})();
