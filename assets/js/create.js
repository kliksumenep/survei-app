/* Alur prototype Buat Survei. Semua state hanya tersimpan di memori halaman. */
(function () {
  "use strict";

  const exampleQuestions = [
    "Seberapa jelas informasi yang diberikan?",
    "Apa masukan yang ingin kamu sampaikan?"
  ];

  const aiExampleQuestions = [
    "Apa yang ingin kamu ketahui melalui survei ini?",
    "Informasi apa yang perlu diberikan oleh pengisi survei?"
  ];

  const templates = [
    {
      id: "pendidikan",
      title: "Penelitian pendidikan",
      description: "Contoh awal untuk memahami pengalaman belajar.",
      questions: [
        "Bagaimana pengalaman Anda dalam mengikuti kegiatan pembelajaran?",
        "Aspek pembelajaran apa yang menurut Anda perlu ditingkatkan?"
      ]
    },
    {
      id: "pelanggan",
      title: "Kepuasan pelanggan",
      description: "Contoh awal untuk memahami pengalaman pelanggan terhadap produk atau layanan.",
      questions: [
        "Bagaimana pengalaman Anda menggunakan produk atau layanan ini?",
        "Hal apa yang paling perlu ditingkatkan?"
      ]
    },
    {
      id: "program",
      title: "Evaluasi program",
      description: "Contoh awal untuk mengumpulkan masukan tentang program atau kegiatan.",
      questions: [
        "Bagaimana pengalaman Anda mengikuti program atau kegiatan ini?",
        "Hal apa yang perlu diperbaiki pada program atau kegiatan ini?"
      ]
    }
  ];

  const sampleRegions = [
    {
      province: "Jawa Barat",
      cities: [
        {
          name: "Kota Bandung",
          districts: [
            { name: "Coblong", villages: ["Dago", "Lebak Gede"] },
            { name: "Sukajadi", villages: ["Cipedes", "Pasteur"] }
          ]
        },
        {
          name: "Kabupaten Bandung",
          districts: [
            { name: "Baleendah", villages: ["Andir", "Jelekong"] },
            { name: "Cileunyi", villages: ["Cileunyi Wetan", "Cibiru Hilir"] }
          ]
        }
      ]
    },
    {
      province: "DKI Jakarta",
      cities: [
        {
          name: "Jakarta Selatan",
          districts: [
            { name: "Kebayoran Baru", villages: ["Senayan", "Gandaria Utara"] },
            { name: "Tebet", villages: ["Manggarai", "Tebet Barat"] }
          ]
        },
        {
          name: "Jakarta Utara",
          districts: [
            { name: "Tanjung Priok", villages: ["Kebon Bawang", "Sungai Bambu"] },
            { name: "Penjaringan", villages: ["Pluit", "Kamal Muara"] }
          ]
        }
      ]
    }
  ];

  const sourceMethods = [
    { id: "typed", title: "Ketik langsung", description: "Masukkan atau edit pertanyaan di area teks.", icon: "file-text" },
    { id: "paste", title: "Salin & tempel", description: "Tempel daftar pertanyaan ke area teks.", icon: "clipboard-list" },
    { id: "document", title: "Unggah dokumen", description: "Unggah dokumen kuesioner (simulasi prototype).", icon: "file-plus-2" },
    { id: "image", title: "Foto/gambar", description: "Gunakan foto atau gambar kuesioner (simulasi prototype).", icon: "file-text" }
  ];

  const state = {
    root: null,
    mode: "",
    lastMode: "",
    stage: "",
    error: "",
    existing: {
      sourceMethod: "",
      questionText: exampleQuestions.join("\n"),
      questions: exampleQuestions.slice()
    },
    start: {
      choice: "",
      activeChoice: "",
      idea: "",
      aiPrompt: "",
      selectedTemplate: "",
      questions: exampleQuestions.slice(),
      reviewOrigin: "",
      configReturnStage: ""
    },
    configuration: {
      projectName: "",
      category: "",
      description: "",
      purpose: "",
      additionalInfo: "",
      respondents: "",
      targetCount: "",
      province: "",
      city: "",
      district: "",
      village: ""
    }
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

  function setStage(stage) {
    state.stage = stage;
    state.error = "";
    render();
    const heading = state.root.querySelector("#create-step-title");
    if (heading) heading.focus({ preventScroll: true });
  }

  function returnToStart() {
    state.mode = "";
    state.stage = "";
    state.error = "";
    render();
    state.root.querySelector("#create-choice-title").focus({ preventScroll: true });
  }

  function renderBackButton(toStart) {
    return '<button class="create-back" type="button" data-action="' + (toStart ? "back-start" : "back") + '">' +
      '<svg class="icon icon--sm" aria-hidden="true"><use href="#i-arrow-left"/></svg>' +
      (toStart ? "Kembali ke pilihan awal" : "Kembali") + '</button>';
  }

  function renderStepHeader(title, description, toStart) {
    return renderBackButton(toStart) +
      '<header class="create-intro create-intro--step"><p class="create-intro__eyebrow">Cara memulai</p>' +
      '<h1 id="create-step-title" tabindex="-1">' + escapeHtml(title) + '</h1>' +
      '<p>' + escapeHtml(description) + '</p></header>';
  }

  function modeCard(mode, title, description, icon) {
    const selected = state.lastMode === mode;
    return '<button class="create-option' + (selected ? " is-selected" : "") + '" type="button" ' +
      'data-create-mode="' + mode + '" aria-pressed="' + selected + '">' +
      '<span class="create-option__icon"><svg class="icon icon--lg" aria-hidden="true"><use href="#i-' + icon + '"/></svg></span>' +
      '<span class="create-option__body"><strong>' + escapeHtml(title) + '</strong><span>' +
      escapeHtml(description) + '</span></span>' +
      '<svg class="icon create-option__arrow" aria-hidden="true"><use href="#i-chevron-right"/></svg></button>';
  }

  function renderStart() {
    state.root.innerHTML =
      '<header class="create-intro"><p class="create-intro__eyebrow">Survei baru</p>' +
      '<h1 id="create-title" class="sr-only">Mulai Survei Baru</h1>' +
      '<p>Buat kuesioner dan siapkan surveimu untuk dibagikan kepada responden.</p></header>' +
      '<section class="create-choice" aria-labelledby="create-choice-title">' +
      '<h2 id="create-choice-title" tabindex="-1">Bagaimana kamu ingin memulai?</h2>' +
      '<div class="create-options">' +
      modeCard("existing", "Saya sudah punya pertanyaan", "Masukkan kuesioner yang sudah kamu buat. Tidak perlu menyusun ulang dari awal.", "file-text") +
      modeCard("start", "Mulai dari awal", "Belum punya pertanyaan? Susun survei secara bertahap sesuai tujuan dan kebutuhanmu.", "flask-conical") +
      '</div></section>';
  }

  function renderExistingMethod() {
    const methodCards = sourceMethods.map((method) => {
      const selected = state.existing.sourceMethod === method.id;
      return '<button class="create-option' + (selected ? " is-selected" : "") + '" type="button" ' +
        'data-source-method="' + method.id + '" aria-pressed="' + selected + '">' +
        '<span class="create-option__icon"><svg class="icon icon--lg" aria-hidden="true"><use href="#i-' +
        method.icon + '"/></svg></span><span class="create-option__body"><strong>' +
        escapeHtml(method.title) + '</strong><span>' + escapeHtml(method.description) +
        '</span></span><svg class="icon create-option__arrow" aria-hidden="true"><use href="#i-chevron-right"/></svg></button>';
    }).join("");

    state.root.innerHTML = renderStepHeader(
      "Saya sudah punya pertanyaan",
      "Pilih cara memasukkan kuesioner yang sudah kamu buat.",
      true
    ) +
      '<section class="create-choice" aria-labelledby="create-source-title">' +
      '<h2 id="create-source-title">Pilih cara memasukkan pertanyaan</h2>' +
      '<div class="create-options">' + methodCards + '</div></section>';
  }

  function renderStartChoice() {
    const choiceCard = (id, title, description, icon) => {
      const selected = state.start.choice === id;
      return '<button class="create-option' + (selected ? " is-selected" : "") + '" type="button" ' +
        'data-start-choice="' + id + '" aria-pressed="' + selected + '">' +
        '<span class="create-option__icon"><svg class="icon icon--lg" aria-hidden="true"><use href="#i-' +
        icon + '"/></svg></span><span class="create-option__body"><strong>' + escapeHtml(title) +
        '</strong><span>' + escapeHtml(description) + '</span></span>' +
        '<svg class="icon create-option__arrow" aria-hidden="true"><use href="#i-chevron-right"/></svg></button>';
    };

    state.root.innerHTML = renderStepHeader(
      "Mulai dari awal",
      "Belum punya pertanyaan? Susun survei secara bertahap sesuai tujuan dan kebutuhanmu.",
      true
    ) +
      '<section class="create-choice" aria-labelledby="create-start-title">' +
      '<h2 id="create-start-title">Pilih titik awal</h2><div class="create-options">' +
      choiceCard("idea", "Ceritakan ide atau kebutuhan survei", "Mulai dengan menjelaskan hal yang ingin kamu ketahui.", "message-circle") +
      choiceCard("template", "Pilih template berdasarkan kebutuhan", "Gunakan contoh awal yang dapat ditinjau dan disesuaikan.", "clipboard-list") +
      choiceCard("ai", "Bantuan AI (simulasi)", "Lihat kerangka tampilan bantuan; belum terhubung ke AI.", "sparkles") +
      '</div></section>';
  }

  function renderError() {
    return '<p class="create-error" id="create-error" role="alert"' +
      (state.error ? "" : " hidden") + '>' + escapeHtml(state.error) + '</p>';
  }

  function renderQuestionInput() {
    const method = sourceMethods.find((item) => item.id === state.existing.sourceMethod);
    if (!method) return "";
    const simulated = method.id === "document" || method.id === "image";
    const notice = simulated
      ? '<aside class="create-info create-info--warning"><strong>Simulasi prototype</strong>' +
        '<p>Belum ada file yang diunggah atau dibaca. Kamu dapat meninjau dan mengedit contoh pertanyaan di bawah ini secara manual.</p></aside>'
      : '<p class="create-help">Contoh lokal tersedia untuk diedit. Hapus atau ganti teksnya dengan pertanyaanmu sendiri.</p>';

    return renderStepHeader(
      method.title,
      method.description,
      false
    ) +
      '<section class="create-work" aria-labelledby="create-input-title">' +
      '<h2 id="create-input-title">' + (simulated ? "Contoh pertanyaan untuk ditinjau" : "Masukkan pertanyaan") + '</h2>' +
      notice +
      '<label class="create-label" for="create-question-input">' +
      (simulated ? "Pertanyaan contoh (bukan hasil pembacaan file)" : "Pertanyaan (satu pertanyaan per baris)") +
      '</label><textarea class="create-textarea" id="create-question-input" rows="6" ' +
      'aria-describedby="create-question-help">' + escapeHtml(state.existing.questionText) + '</textarea>' +
      '<p class="create-help" id="create-question-help">Kamu dapat mengedit contoh ini sebelum pemeriksaan.</p>' +
      renderError() +
      '<div class="create-actions"><button class="btn btn--secondary" type="button" data-action="reset-existing-example">Pulihkan contoh</button>' +
      '<button class="btn btn--primary" type="button" data-action="review-existing">Periksa pertanyaan</button></div></section>';
  }

  function renderTemplateSelection() {
    const cards = templates.map((template) =>
      '<button class="create-option" type="button" data-template="' + template.id + '">' +
      '<span class="create-option__icon"><svg class="icon icon--lg" aria-hidden="true"><use href="#i-clipboard-list"/></svg></span>' +
      '<span class="create-option__body"><strong>' + escapeHtml(template.title) + '</strong><span>' +
      escapeHtml(template.description) + '</span></span>' +
      '<svg class="icon create-option__arrow" aria-hidden="true"><use href="#i-chevron-right"/></svg></button>'
    ).join("");

    state.root.innerHTML = renderStepHeader(
      "Pilih template",
      "Pilih contoh awal yang paling dekat dengan kebutuhanmu. Template dapat diedit dan perlu disesuaikan.",
      false
    ) +
      '<section class="create-choice" aria-labelledby="create-template-title">' +
      '<h2 id="create-template-title">Template berdasarkan kebutuhan</h2>' +
      '<div class="create-options">' + cards + '</div>' +
      '<p class="create-help">Contoh ini bukan kuesioner tervalidasi.</p></section>';
  }

  function renderIdeaInput() {
    state.root.innerHTML = renderStepHeader(
      "Ceritakan ide atau kebutuhan survei",
      "Tuliskan secara singkat hal yang ingin kamu ketahui melalui survei.",
      false
    ) +
      '<section class="create-work" aria-labelledby="create-idea-title">' +
      '<h2 id="create-idea-title">Gagasan survei</h2>' +
      '<label class="create-label" for="create-idea-input">Apa yang ingin kamu ketahui?</label>' +
      '<textarea class="create-textarea" id="create-idea-input" rows="5" placeholder="Contoh: memahami pengalaman pengguna terhadap suatu layanan...">' +
      escapeHtml(state.start.idea) + '</textarea>' +
      '<p class="create-help">Langkah ini hanya menampung teks di halaman prototype; belum ada rancangan yang dibuat otomatis.</p>' +
      renderError() +
      '<div class="create-actions"><button class="btn btn--primary" type="button" data-action="review-idea">Tinjau contoh pertanyaan</button></div></section>';
  }

  function renderAiInput() {
    state.root.innerHTML = renderStepHeader(
      "Bantuan AI (simulasi)",
      "Ceritakan kebutuhan survei untuk melihat contoh tampilan tahap bantuan.",
      false
    ) +
      '<section class="create-work" aria-labelledby="create-ai-title">' +
      '<h2 id="create-ai-title">Contoh alur bantuan</h2>' +
      '<aside class="create-info"><strong>Belum terhubung ke AI</strong>' +
      '<p>Tombol di bawah hanya menampilkan contoh statis. Isi contoh tidak dihasilkan dari masukanmu.</p></aside>' +
      '<label class="create-label" for="create-ai-input">Kebutuhan survei</label>' +
      '<textarea class="create-textarea" id="create-ai-input" rows="5" placeholder="Jelaskan kebutuhan surveimu...">' +
      escapeHtml(state.start.aiPrompt) + '</textarea>' +
      renderError() +
      '<div class="create-actions"><button class="btn btn--secondary" type="button" data-action="show-ai-example">Tampilkan contoh simulasi</button></div></section>';
  }

  function currentQuestions() {
    return state.mode === "existing" ? state.existing.questions : state.start.questions;
  }

  function reviewContext() {
    if (state.mode === "existing") {
      const method = sourceMethods.find((item) => item.id === state.existing.sourceMethod);
      return {
        title: "Cara memasukkan: " + (method ? method.title : "belum dipilih"),
        note: method && (method.id === "document" || method.id === "image")
          ? "File/gambar belum diunggah atau dibaca. Pertanyaan di sini adalah contoh lokal dan dapat diedit manual."
          : "Periksa dan edit setiap pertanyaan sebelum melanjutkan."
      };
    }

    if (state.start.reviewOrigin === "idea-input") {
      return {
        title: "Ide atau kebutuhan yang kamu tulis",
        note: "Pertanyaan di bawah adalah contoh umum untuk ditinjau, bukan hasil yang dibuat otomatis dari ide."
      };
    }
    if (state.start.reviewOrigin === "template-select") {
      const template = templates.find((item) => item.id === state.start.selectedTemplate);
      return {
        title: "Template: " + (template ? template.title : ""),
        note: "Sesuaikan contoh pertanyaan ini dengan tujuan dan responden. Template ini bukan instrumen tervalidasi."
      };
    }
    return {
      title: "Contoh alur bantuan AI",
      note: "Ini contoh statis untuk simulasi prototype, bukan hasil AI dan tidak berasal dari masukanmu."
    };
  }

  function renderQuestionList(questions) {
    if (!questions.length) {
      return '<p class="create-empty">Belum ada pertanyaan. Tambahkan pertanyaan untuk ditinjau.</p>';
    }
    return '<ol class="create-question-list">' + questions.map((question, index) =>
      '<li class="create-question-item"><label for="create-review-question-' + index +
      '">Pertanyaan ' + (index + 1) + '</label><textarea class="create-textarea" rows="2" ' +
      'id="create-review-question-' + index + '" data-question-index="' + index + '">' +
      escapeHtml(question) + '</textarea><button class="create-remove" type="button" data-remove-question="' +
      index + '" aria-label="Hapus pertanyaan ' + (index + 1) + '">Hapus</button></li>'
    ).join("") + '</ol>';
  }

  function renderReview() {
    const context = reviewContext();
    const extraContext = state.mode === "start" && state.start.reviewOrigin === "idea-input"
      ? '<div class="create-info"><strong>' + escapeHtml(context.title) + '</strong><p>' +
        escapeHtml(state.start.idea) + '</p></div>'
      : '<p class="create-review__context">' + escapeHtml(context.title) + '</p>';

    state.root.innerHTML = renderStepHeader(
      "Periksa pertanyaan",
      "Tinjau kembali rancangan pertanyaan sebelum menuju konfigurasi proyek.",
      false
    ) +
      '<section class="create-work create-review" aria-labelledby="create-review-title">' +
      '<h2 id="create-review-title">Pemeriksaan rancangan</h2>' + extraContext +
      '<p class="create-help">' + escapeHtml(context.note) + '</p>' +
      renderQuestionList(currentQuestions()) +
      '<button class="create-add" type="button" data-action="add-question">Tambah pertanyaan</button>' +
      renderError() +
      '<div class="create-actions"><button class="btn btn--primary" type="button" data-action="continue-config">Lanjut ke konfigurasi proyek</button></div>' +
      '</section>';
  }

  function renderConfigIdentity() {
    state.root.innerHTML = renderStepHeader(
      "Identitas proyek",
      "Beri nama dan pilih kategori agar proyek mudah dikenali.",
      false
    ) +
      '<section class="create-work create-config" aria-labelledby="create-config-title">' +
      '<p class="create-config__step">Konfigurasi proyek · 1 dari 3</p>' +
      '<h2 id="create-config-title">Identitas</h2>' +
      '<label class="create-label" for="config-project-name">Nama proyek <span class="create-required">(wajib)</span></label>' +
      '<input class="create-input" id="config-project-name" data-config-field="projectName" type="text" value="' +
      escapeHtml(state.configuration.projectName) + '" autocomplete="off">' +
      '<label class="create-label" for="config-category">Kategori <span class="create-required">(wajib)</span></label>' +
      '<select class="create-select" id="config-category" data-config-field="category">' +
      '<option value=""' + (state.configuration.category ? "" : " selected") + '>Pilih kategori</option>' +
      ["Akademik", "Bisnis", "Organisasi"].map((category) =>
        '<option value="' + category + '"' + (state.configuration.category === category ? " selected" : "") + '>' +
        category + '</option>'
      ).join("") + '</select>' +
      '<label class="create-label" for="config-description">Deskripsi singkat <span class="create-optional">(opsional)</span></label>' +
      '<textarea class="create-textarea" id="config-description" data-config-field="description" rows="3">' +
      escapeHtml(state.configuration.description) + '</textarea>' +
      renderError() +
      '<div class="create-actions"><button class="btn btn--primary" type="button" data-action="config-next-purpose">Lanjut ke tujuan</button></div>' +
      '</section>';
  }

  function renderConfigPurpose() {
    state.root.innerHTML = renderStepHeader(
      "Tujuan survei",
      "Jelaskan hal yang ingin dicapai melalui survei ini.",
      false
    ) +
      '<section class="create-work create-config" aria-labelledby="create-config-title">' +
      '<p class="create-config__step">Konfigurasi proyek · 2 dari 3</p>' +
      '<h2 id="create-config-title">Tujuan</h2>' +
      '<label class="create-label" for="config-purpose">Tujuan survei <span class="create-required">(wajib)</span></label>' +
      '<textarea class="create-textarea" id="config-purpose" data-config-field="purpose" rows="4" placeholder="Apa yang ingin diketahui atau dicapai?">' +
      escapeHtml(state.configuration.purpose) + '</textarea>' +
      '<label class="create-label" for="config-additional-info">Informasi tambahan <span class="create-optional">(opsional)</span></label>' +
      '<textarea class="create-textarea" id="config-additional-info" data-config-field="additionalInfo" rows="3" placeholder="Catatan konteks atau informasi pendukung">' +
      escapeHtml(state.configuration.additionalInfo) + '</textarea>' +
      renderError() +
      '<div class="create-actions"><button class="btn btn--primary" type="button" data-action="config-next-respondents">Lanjut ke responden</button></div>' +
      '</section>';
  }

  function findRegion(province, city, district) {
    const provinceData = sampleRegions.find((region) => region.province === province);
    const cityData = provinceData && provinceData.cities.find((item) => item.name === city);
    const districtData = cityData && cityData.districts.find((item) => item.name === district);
    return { provinceData, cityData, districtData };
  }

  function selectOptions(items, selectedValue, placeholder) {
    return '<option value=""' + (selectedValue ? "" : " selected") + '>' + placeholder + '</option>' +
      items.map((item) => {
        const value = typeof item === "string" ? item : item.name;
        return '<option value="' + escapeHtml(value) + '"' +
          (selectedValue === value ? " selected" : "") + '>' + escapeHtml(value) + '</option>';
      }).join("");
  }

  function renderConfigRespondents() {
    const { provinceData, cityData, districtData } = findRegion(
      state.configuration.province,
      state.configuration.city,
      state.configuration.district
    );
    state.root.innerHTML = renderStepHeader(
      "Responden dan wilayah",
      "Tentukan siapa yang menjadi sasaran survei dan perkiraan jangkauannya.",
      false
    ) +
      '<section class="create-work create-config" aria-labelledby="create-config-title">' +
      '<p class="create-config__step">Konfigurasi proyek · 3 dari 3</p>' +
      '<h2 id="create-config-title">Responden</h2>' +
      '<label class="create-label" for="config-respondents">Sasaran atau karakteristik responden <span class="create-required">(wajib)</span></label>' +
      '<textarea class="create-textarea" id="config-respondents" data-config-field="respondents" rows="3" placeholder="Contoh: pelanggan yang menggunakan layanan dalam tiga bulan terakhir">' +
      escapeHtml(state.configuration.respondents) + '</textarea>' +
      '<label class="create-label" for="config-target-count">Target jumlah responden <span class="create-optional">(opsional)</span></label>' +
      '<input class="create-input" id="config-target-count" data-config-field="targetCount" type="number" min="1" step="1" inputmode="numeric" value="' +
      escapeHtml(state.configuration.targetCount) + '">' +
      '<p class="create-help">Masukkan perkiraan jumlah; dapat dikosongkan untuk saat ini.</p>' +
      '<h3 class="create-config__subheading">Wilayah survei <span class="create-optional">(opsional)</span></h3>' +
      '<p class="create-help">Pilihan wilayah hanya contoh untuk memperlihatkan dropdown bertingkat, bukan database wilayah lengkap.</p>' +
      '<div class="create-region-grid">' +
      '<label class="create-field">Provinsi<select class="create-select" data-config-location="province">' +
      selectOptions(sampleRegions.map((region) => region.province), state.configuration.province, "Pilih provinsi") +
      '</select></label>' +
      '<label class="create-field">Kabupaten/kota<select class="create-select" data-config-location="city"' +
      (provinceData ? "" : " disabled") + '>' +
      selectOptions(provinceData ? provinceData.cities : [], state.configuration.city, "Pilih kabupaten/kota") +
      '</select></label>' +
      '<label class="create-field">Kecamatan<select class="create-select" data-config-location="district"' +
      (cityData ? "" : " disabled") + '>' +
      selectOptions(cityData ? cityData.districts : [], state.configuration.district, "Pilih kecamatan") +
      '</select></label>' +
      '<label class="create-field">Desa/kelurahan<select class="create-select" data-config-location="village"' +
      (districtData ? "" : " disabled") + '>' +
      selectOptions(districtData ? districtData.villages : [], state.configuration.village, "Pilih desa/kelurahan") +
      '</select></label></div>' +
      renderError() +
      '<div class="create-actions"><button class="btn btn--primary" type="button" data-action="config-next-summary">Lihat ringkasan</button></div>' +
      '</section>';
  }

  function summaryItem(label, value) {
    return '<div><dt>' + escapeHtml(label) + '</dt><dd>' +
      (value ? escapeHtml(value) : '<span class="create-config__empty">Belum diisi</span>') + '</dd></div>';
  }

  function renderConfigSummary() {
    const config = state.configuration;
    const questionCount = currentQuestions().filter((question) => question.trim()).length;
    const location = [config.province, config.city, config.district, config.village].filter(Boolean).join(" · ");
    state.root.innerHTML = renderStepHeader(
      "Ringkasan proyek",
      "Pastikan informasi proyek sudah sesuai. Kamu masih dapat mengedit setiap bagian.",
      false
    ) +
      '<section class="create-work create-config" aria-labelledby="create-config-title">' +
      '<p class="create-config__step">Konfigurasi proyek · Ringkasan</p>' +
      '<h2 id="create-config-title">Periksa isian</h2>' +
      '<section class="create-config__group" aria-labelledby="config-summary-identity">' +
      '<div class="create-config__group-heading"><h3 id="config-summary-identity">Identitas</h3>' +
      '<button class="create-config__edit" type="button" data-config-stage="config-identity">Edit identitas</button></div>' +
      '<dl class="create-config__values">' +
      summaryItem("Nama proyek", config.projectName) + summaryItem("Kategori", config.category) +
      summaryItem("Deskripsi", config.description) + '</dl></section>' +
      '<section class="create-config__group" aria-labelledby="config-summary-purpose">' +
      '<div class="create-config__group-heading"><h3 id="config-summary-purpose">Tujuan</h3>' +
      '<button class="create-config__edit" type="button" data-config-stage="config-purpose">Edit tujuan</button></div>' +
      '<dl class="create-config__values">' +
      summaryItem("Tujuan survei", config.purpose) + summaryItem("Informasi tambahan", config.additionalInfo) +
      '</dl></section>' +
      '<section class="create-config__group" aria-labelledby="config-summary-respondents">' +
      '<div class="create-config__group-heading"><h3 id="config-summary-respondents">Responden dan wilayah</h3>' +
      '<button class="create-config__edit" type="button" data-config-stage="config-respondents">Edit responden</button></div>' +
      '<dl class="create-config__values">' + summaryItem("Sasaran responden", config.respondents) +
      summaryItem("Target jumlah", config.targetCount ? config.targetCount + " responden" : "") +
      summaryItem("Wilayah survei", location) + '</dl></section>' +
      '<div class="create-config__summary"><strong>Rancangan pertanyaan</strong><span>' +
      questionCount + ' pertanyaan · ' + (state.mode === "existing" ? "Saya sudah punya pertanyaan" : "Mulai dari awal") +
      '</span></div>' +
      '<p class="create-next__note">Informasi ini hanya tersimpan sementara di halaman prototype. Proyek belum disimpan ke server dan survei belum dipublikasikan.</p>' +
      renderError() +
      '<div class="create-actions"><button class="btn btn--primary" type="button" data-action="continue-c4">Lanjut ke C4</button></div>' +
      '</section>';
  }

  function renderC4Ready() {
    state.root.innerHTML = renderStepHeader(
      "Konfigurasi selesai",
      "Informasi proyek sudah disiapkan untuk alur berikutnya.",
      false
    ) +
      '<section class="create-next create-config" aria-labelledby="create-c4-title">' +
      '<span class="badge badge--active">Tahap C3 selesai</span>' +
      '<h2 id="create-c4-title">Siap melanjutkan ke C4</h2>' +
      '<p class="create-next__description">Isian konfigurasi tetap tersedia selama alur ini berjalan. Tahap C4 belum dibangun pada langkah ini.</p>' +
      '<p class="create-next__note">Belum ada proyek yang disimpan ke server atau survei yang dipublikasikan.</p>' +
      '<div class="create-actions"><button class="btn btn--secondary" type="button" data-action="back-config-summary">Kembali ke ringkasan</button></div>' +
      '</section>';
  }

  function render() {
    if (!state.stage) {
      renderStart();
    } else if (state.stage === "existing-method") {
      renderExistingMethod();
    } else if (state.stage === "existing-input") {
      state.root.innerHTML = renderQuestionInput();
    } else if (state.stage === "existing-review" || state.stage === "start-review") {
      renderReview();
    } else if (state.stage === "start-choice") {
      renderStartChoice();
    } else if (state.stage === "idea-input") {
      renderIdeaInput();
    } else if (state.stage === "template-select") {
      renderTemplateSelection();
    } else if (state.stage === "ai-input") {
      renderAiInput();
    } else if (state.stage === "config-identity") {
      renderConfigIdentity();
    } else if (state.stage === "config-purpose") {
      renderConfigPurpose();
    } else if (state.stage === "config-respondents") {
      renderConfigRespondents();
    } else if (state.stage === "config-summary") {
      renderConfigSummary();
    } else if (state.stage === "c4-ready") {
      renderC4Ready();
    }
  }

  function showError(message) {
    state.error = message;
    const error = state.root.querySelector("#create-error");
    if (error) {
      error.textContent = message;
      error.hidden = false;
    }
  }

  function beginReview(origin) {
    state.start.reviewOrigin = origin;
    state.stage = "start-review";
    state.error = "";
    render();
    state.root.querySelector("#create-step-title").focus({ preventScroll: true });
  }

  function reviewExistingQuestions() {
    const text = state.root.querySelector("#create-question-input").value;
    const questions = text.split(/\r?\n/).map((question) => question.trim()).filter(Boolean);
    if (!questions.length) {
      showError("Masukkan setidaknya satu pertanyaan sebelum pemeriksaan.");
      state.root.querySelector("#create-question-input").focus();
      return;
    }
    state.existing.questionText = text;
    state.existing.questions = questions;
    setStage("existing-review");
  }

  function continueToConfiguration() {
    const questions = currentQuestions();
    if (!questions.length || questions.some((question) => !question.trim())) {
      showError("Lengkapi atau hapus pertanyaan kosong sebelum melanjutkan.");
      return;
    }
    state.start.configReturnStage = state.stage;
    setStage("config-identity");
  }

  function continueToPurpose() {
    if (!state.configuration.projectName.trim()) {
      showError("Isi nama proyek terlebih dahulu.");
      state.root.querySelector("#config-project-name").focus();
      return;
    }
    if (!["Akademik", "Bisnis", "Organisasi"].includes(state.configuration.category)) {
      showError("Pilih kategori proyek terlebih dahulu.");
      state.root.querySelector("#config-category").focus();
      return;
    }
    setStage("config-purpose");
  }

  function continueToRespondents() {
    if (!state.configuration.purpose.trim()) {
      showError("Isi tujuan survei terlebih dahulu.");
      state.root.querySelector("#config-purpose").focus();
      return;
    }
    setStage("config-respondents");
  }

  function continueToSummary() {
    if (!state.configuration.respondents.trim()) {
      showError("Isi sasaran responden terlebih dahulu.");
      state.root.querySelector("#config-respondents").focus();
      return;
    }
    const targetCount = state.configuration.targetCount.trim();
    if (targetCount && (!/^\d+$/.test(targetCount) || Number(targetCount) < 1)) {
      showError("Target jumlah harus berupa bilangan bulat lebih dari nol.");
      state.root.querySelector("#config-target-count").focus();
      return;
    }
    setStage("config-summary");
  }

  function updateRegion(event) {
    const field = event.target.dataset.configLocation;
    if (!field) return;
    const config = state.configuration;
    config[field] = event.target.value;
    if (field === "province") {
      config.city = "";
      config.district = "";
      config.village = "";
    } else if (field === "city") {
      config.district = "";
      config.village = "";
    } else if (field === "district") {
      config.village = "";
    }
    renderConfigRespondents();
    const nextField = state.root.querySelector('[data-config-location="' + field + '"]');
    if (nextField) nextField.focus({ preventScroll: true });
  }

  function goBack() {
    state.error = "";
    if (state.stage === "existing-method" || state.stage === "start-choice") {
      returnToStart();
    } else if (state.stage === "existing-input") {
      setStage("existing-method");
    } else if (state.stage === "existing-review") {
      state.existing.questionText = state.existing.questions.join("\n");
      setStage("existing-input");
    } else if (state.stage === "idea-input" || state.stage === "template-select" || state.stage === "ai-input") {
      setStage("start-choice");
    } else if (state.stage === "start-review") {
      setStage(state.start.reviewOrigin || "start-choice");
    } else if (state.stage === "config-identity") {
      setStage(state.start.configReturnStage || (state.mode === "existing" ? "existing-review" : "start-review"));
    } else if (state.stage === "config-purpose") {
      setStage("config-identity");
    } else if (state.stage === "config-respondents") {
      setStage("config-purpose");
    } else if (state.stage === "config-summary") {
      setStage("config-respondents");
    } else if (state.stage === "c4-ready") {
      setStage("config-summary");
    }
  }

  function onClick(event) {
    const button = event.target.closest("button");
    if (!button || !state.root.contains(button)) return;

    if (button.dataset.createMode) {
      state.mode = button.dataset.createMode;
      state.lastMode = state.mode;
      setStage(state.mode === "existing" ? "existing-method" : "start-choice");
    } else if (button.dataset.sourceMethod) {
      state.existing.sourceMethod = button.dataset.sourceMethod;
      setStage("existing-input");
    } else if (button.dataset.startChoice) {
      const previousChoice = state.start.activeChoice;
      state.start.choice = button.dataset.startChoice;
      if (state.start.choice === "idea") {
        if (previousChoice !== "idea") state.start.questions = exampleQuestions.slice();
        state.start.activeChoice = "idea";
        setStage("idea-input");
      } else if (state.start.choice === "template") {
        state.start.activeChoice = "template";
        setStage("template-select");
      } else {
        if (previousChoice !== "ai") state.start.questions = aiExampleQuestions.slice();
        state.start.activeChoice = "ai";
        setStage("ai-input");
      }
    } else if (button.dataset.template) {
      const template = templates.find((item) => item.id === button.dataset.template);
      if (!template) return;
      if (state.start.selectedTemplate !== template.id || state.start.activeChoice !== "template") {
        state.start.questions = template.questions.slice();
      }
      state.start.selectedTemplate = template.id;
      state.start.activeChoice = "template";
      beginReview("template-select");
    } else if (button.dataset.action === "back-start") {
      returnToStart();
    } else if (button.dataset.action === "back") {
      goBack();
    } else if (button.dataset.action === "reset-existing-example") {
      state.existing.questionText = exampleQuestions.join("\n");
      render();
      state.root.querySelector("#create-question-input").focus();
    } else if (button.dataset.action === "review-existing") {
      reviewExistingQuestions();
    } else if (button.dataset.action === "review-idea") {
      state.start.idea = state.root.querySelector("#create-idea-input").value.trim();
      if (!state.start.idea) {
        showError("Ceritakan ide atau kebutuhan surveimu terlebih dahulu.");
        state.root.querySelector("#create-idea-input").focus();
        return;
      }
      if (state.start.activeChoice !== "idea") state.start.questions = exampleQuestions.slice();
      state.start.activeChoice = "idea";
      beginReview("idea-input");
    } else if (button.dataset.action === "show-ai-example") {
      state.start.aiPrompt = state.root.querySelector("#create-ai-input").value.trim();
      if (!state.start.aiPrompt) {
        showError("Tuliskan kebutuhan survei untuk melihat contoh simulasi.");
        state.root.querySelector("#create-ai-input").focus();
        return;
      }
      if (state.start.activeChoice !== "ai") state.start.questions = aiExampleQuestions.slice();
      state.start.activeChoice = "ai";
      beginReview("ai-input");
    } else if (button.dataset.action === "add-question") {
      currentQuestions().push("");
      render();
      const lastQuestion = currentQuestions().length - 1;
      state.root.querySelector("#create-review-question-" + lastQuestion).focus();
    } else if (button.dataset.removeQuestion !== undefined) {
      const index = Number(button.dataset.removeQuestion);
      currentQuestions().splice(index, 1);
      render();
      const next = Math.min(index, currentQuestions().length - 1);
      const target = next >= 0
        ? state.root.querySelector("#create-review-question-" + next)
        : state.root.querySelector('[data-action="add-question"]');
      target.focus();
    } else if (button.dataset.action === "continue-config") {
      continueToConfiguration();
    } else if (button.dataset.action === "config-next-purpose") {
      continueToPurpose();
    } else if (button.dataset.action === "config-next-respondents") {
      continueToRespondents();
    } else if (button.dataset.action === "config-next-summary") {
      continueToSummary();
    } else if (button.dataset.configStage) {
      if (["config-identity", "config-purpose", "config-respondents"].includes(button.dataset.configStage)) {
        setStage(button.dataset.configStage);
      }
    } else if (button.dataset.action === "continue-c4") {
      setStage("c4-ready");
    } else if (button.dataset.action === "back-config-summary") {
      setStage("config-summary");
    }
  }

  function onInput(event) {
    const target = event.target;
    if (target.id === "create-question-input") {
      state.existing.questionText = target.value;
    } else if (target.id === "create-idea-input") {
      state.start.idea = target.value;
    } else if (target.id === "create-ai-input") {
      state.start.aiPrompt = target.value;
    } else if (target.dataset.questionIndex !== undefined) {
      currentQuestions()[Number(target.dataset.questionIndex)] = target.value;
    } else if (target.dataset.configField) {
      state.configuration[target.dataset.configField] = target.value;
    } else {
      return;
    }

    const error = state.root.querySelector("#create-error");
    if (error) error.hidden = true;
  }

  function onChange(event) {
    updateRegion(event);
  }

  function mount(root) {
    state.root = root;
    render();
    root.addEventListener("click", onClick);
    root.addEventListener("input", onInput);
    root.addEventListener("change", onChange);
  }

  window.SURVEI_CREATE = {
    mount,
    focusTarget() {
      return state.root.querySelector(state.stage ? "#create-step-title" : "#create-choice-title");
    }
  };
})();
