import "../../shared/survei-renderer.js";
import { OnlineApi } from "./online-api.js";
import { mountBannerGallery } from "./banner-gallery.js";

const BUILDER_MARKUP = `<div id="adminMode">
    <header class="app-header">
      <div class="header-inner">
        <a class="builder-back" href="#/survei-saya"><i class="bi bi-arrow-left" aria-hidden="true"></i><span>Kembali</span></a>
        <div class="header-survey">
          <label class="header-survey-label" for="headerSurveyTitle">Judul Survei</label>
          <textarea id="headerSurveyTitle" rows="2" aria-label="Judul survei" placeholder="Beri judul survei"></textarea>
          <span id="statusPill" class="status-pill" role="status" aria-live="polite">Belum disimpan</span>
        </div>
        <div class="header-actions">
          <button id="previewBtn" class="btn secondary header-icon-button" type="button" title="Lihat pratinjau"><i class="bi bi-eye" aria-hidden="true"></i><span>Preview</span></button>
          <button id="publishBtn" class="btn accent" type="button"><span>Terbitkan</span></button>
          <div class="more-actions">
            <button id="moreActionsBtn" class="btn secondary header-icon-button more-actions-trigger" type="button" aria-label="Tindakan lainnya" title="Tindakan lainnya" aria-expanded="false" aria-controls="moreActionsMenu"><i class="bi bi-three-dots-vertical" aria-hidden="true"></i></button>
            <div id="moreActionsMenu" class="more-actions-menu" hidden>
              <button id="saveBtn" type="button"><i class="bi bi-download" aria-hidden="true"></i> Simpan lokal</button>
              <button id="saveOnlineBtn" type="button"><i class="bi bi-cloud-check" aria-hidden="true"></i> Simpan online</button>
              <button id="accountBtn" type="button"><i class="bi bi-person-lock" aria-hidden="true"></i> Akun dan penyimpanan online</button>
              <button id="newSurveyBtn" type="button"><i class="bi bi-file-earmark-plus" aria-hidden="true"></i> Buat survei baru</button>
              <button id="loadBtn" type="button"><i class="bi bi-folder2-open" aria-hidden="true"></i> Buka draft tersimpan</button>
              <button id="exportBtn" type="button"><i class="bi bi-box-arrow-down" aria-hidden="true"></i> Ekspor JSON</button>
              <label class="more-actions-menu__file"><i class="bi bi-upload" aria-hidden="true"></i> Impor JSON<input id="importFile" type="file" accept=".json,application/json"></label>
            </div>
          </div>
        </div>
      </div>
    </header>

    <main>
      <div class="workspace-title">
        <label class="help" for="surveySelect">Pindah survei</label>
        <select id="surveySelect" class="survey-select" aria-label="Pindah survei"></select>
      </div>

      <nav class="tabs" aria-label="Menu builder">
        <button class="tab-button" type="button" data-tab="questions" aria-selected="true"><i class="bi bi-ui-checks" aria-hidden="true"></i> Pertanyaan</button>
        <button class="tab-button" type="button" data-tab="answers" aria-selected="false"><i class="bi bi-chat-square-text" aria-hidden="true"></i> Jawaban</button>
        <button class="tab-button" type="button" data-tab="settings" aria-selected="false"><i class="bi bi-sliders" aria-hidden="true"></i> Setelan</button>
      </nav>

      <section id="questionsView" class="builder-grid" aria-label="Editor pertanyaan">
        <section class="panel question-list-panel">
          <div class="panel-header">
            <div>
              <h2>Pertanyaan survei <span id="questionCount"></span></h2>
              <p class="help">Pilih kartu untuk mengubah pertanyaan. Gunakan tombol panah untuk mengatur urutannya.</p>
            </div>
          </div>
          <div class="panel-body">
            <div id="questionList" class="question-list"></div>
            <div class="list-footer">
              <button id="addQuestionBottom" class="btn secondary add-question-button" type="button"><i class="bi bi-plus-circle" aria-hidden="true"></i> Tambah pertanyaan</button>
            </div>
          </div>
        </section>
      </section>

      <section id="answersView" class="answers-view hidden" aria-label="Jawaban survei">
        <div id="answersContent" class="answers-content" aria-live="polite"></div>
      </section>

      <section id="settingsView" class="hidden" aria-label="Pengaturan identitas survei">
        <div class="section-toolbar">
          <div>
            <h2 style="margin:0;color:var(--navy);font-size:17px">Setelan survei</h2>
            <p class="help" style="margin:3px 0 0">Perubahan pada draft tidak mengubah versi yang sudah dipublikasikan.</p>
          </div>
        </div>

        <div id="surveySettings" class="settings-grid"></div>
        <section class="panel" style="margin-top:14px">
          <div class="panel-header"><h2>Riwayat terbit</h2></div>
          <div id="versionHistory" class="panel-body"></div>
        </section>
      </section>
    </main>
  </div>

  <div id="previewMode" class="hidden">
    <header class="preview-header">
      <div class="preview-header-inner">
        <button id="exitPreviewBtn" class="btn secondary small" type="button"><i class="bi bi-arrow-left" aria-hidden="true"></i> Kembali ke editor</button>
      </div>
    </header>
    <div id="respondentPreview" class="preview-wrap"></div>
  </div>

  <div id="toast" class="toast hidden" role="status" aria-live="polite"></div>
  <div id="onlineDialog" class="online-dialog-backdrop hidden">
    <section class="online-dialog" role="dialog" aria-modal="true" aria-labelledby="onlineDialogTitle">
      <button id="closeOnlineDialog" class="online-dialog__close" type="button" aria-label="Tutup"><i class="bi bi-x-lg" aria-hidden="true"></i></button>
      <h2 id="onlineDialogTitle">Akun dan penyimpanan online</h2>
      <p class="help">Draft lokal tetap tersedia tanpa login. Gunakan akun Survei App untuk menyimpan survei ke organisasi atau menerbitkannya.</p>
      <form id="onlineForm">
        <div id="loginFields">
          <label class="online-field">Email<input id="onlineEmail" type="text" inputmode="email" autocomplete="username"></label>
          <label class="online-field">Kata sandi<input id="onlinePassword" type="password" autocomplete="current-password"></label>
        </div>
        <div id="organizationPicker" class="online-field hidden">
          <label for="organizationSelect">Organisasi</label>
          <select id="organizationSelect" required></select>
        </div>
        <div id="organizationCreate" class="online-field hidden">
          <label for="newOrganizationName">Nama organisasi baru</label>
          <input id="newOrganizationName" type="text" maxlength="160" autocomplete="organization">
          <button id="createOrganizationBtn" class="btn secondary" type="button">Buat organisasi</button>
        </div>
        <p id="onlineMessage" class="online-message" role="status"></p>
        <div class="online-dialog__actions">
          <button id="onlineSubmit" class="btn" type="submit">Masuk</button>
          <button id="onlineSignUp" class="btn secondary" type="button">Daftar akun</button>
          <button id="onlineRecover" class="btn secondary" type="button">Lupa kata sandi?</button>
          <button id="onlineLogout" class="btn secondary hidden" type="button">Keluar</button>
          <button id="cancelOnlineDialog" class="btn secondary" type="button">Batal</button>
        </div>
      </form>
    </section>
  </div>`;
const mountedRoots = new WeakMap();
let stylesPromise;

function ensureStyles() {
  if (stylesPromise) return stylesPromise;
  const existing = document.querySelector('link[data-survei-builder-styles]');
  if (existing && existing.sheet) {
    stylesPromise = Promise.resolve();
    return stylesPromise;
  }
  stylesPromise = new Promise((resolve, reject) => {
    const link = existing || document.createElement("link");
    link.rel = "stylesheet";
    link.href = new URL("../css/builder.css", import.meta.url).href;
    link.dataset.surveiBuilderStyles = "";
    link.addEventListener("load", resolve, {once:true});
    link.addEventListener("error", () => reject(new Error("Gagal memuat assets/css/builder.css.")), {once:true});
    if (!existing) document.head.appendChild(link);
  });
  return stylesPromise;
}

/** Mount once per root; destroy() flushes pending autosave and releases Builder listeners. */
export async function mount(root) {
  if (!root || root.nodeType !== 1 || typeof root.replaceChildren !== "function") {
    throw new TypeError("SurveiBuilder.mount(root) memerlukan elemen HTML.");
  }
  const existing = mountedRoots.get(root);
  if (existing) return existing;

  const mounting = (async () => {
    await ensureStyles();
    if (!window.SurveiRenderer || typeof window.SurveiRenderer.mount !== "function") {
      throw new Error("Runtime shared/survei-renderer.js tidak tersedia.");
    }
    root.classList.add("survey-builder");
    root.innerHTML = BUILDER_MARKUP;
    const instance = createInstance(root);
    let destroyed = false;
    return {
      createProjectFromMaster(source) {
        if (destroyed) throw new Error("Builder sudah ditutup.");
        return instance.createProjectFromMaster(source);
      },
      openOnlineSurvey(project) {
        if (destroyed) throw new Error("Builder sudah ditutup.");
        return instance.openOnlineSurvey(project);
      },
      destroy() {
        if (destroyed) return;
        destroyed = true;
        instance.destroy();
        root.replaceChildren();
        root.classList.remove("survey-builder");
        mountedRoots.delete(root);
      }
    };
  })();
  mountedRoots.set(root, mounting);
  try {
    return await mounting;
  } catch (error) {
    mountedRoots.delete(root);
    root.replaceChildren();
    root.classList.remove("survey-builder");
    throw error;
  }
}

function createInstance(root) {
"use strict";

    const STORAGE_KEY = "survei-app-builder:v1";
    const SCHEMA_VERSION = 2;
    const QUESTION_TYPES = [
      ["yesno", "Ya / Tidak"],
      ["radio", "Pilihan ganda"],
      ["checkbox", "Kotak centang"],
      ["scale", "Skala penilaian"],
      ["stars", "Rating bintang"],
      ["choice_ae", "Pilihan A–E"],
      ["select", "Dropdown"],
      ["toggle", "Persetujuan / toggle"],
      ["matrix", "Matriks"],
      ["ranking", "Urutan / ranking"],
      ["input", "Jawaban angka / teks"],
      ["datetimeupload", "Tanggal, waktu, unggah"]
    ];
    const TYPE_NAMES = Object.fromEntries(QUESTION_TYPES);
    const OPTION_TYPES = ["yesno", "radio", "checkbox", "scale", "choice_ae", "select", "ranking"];

    const DEFAULT_SURVEY = {
      category: "business",
      title: "Bagaimana Pengalaman Anda Bersama Mitra Auto?",
      description: "Yth. Bapak/Ibu pelanggan Mitra Auto, kami ingin memahami pengalaman Anda menggunakan layanan bengkel, mulai dari servis, perawatan, hingga perbaikan kendaraan. Masukan Anda akan menjadi bahan evaluasi untuk meningkatkan kualitas pelayanan.",
      surveyInfo: "Partisipasi bersifat sukarela. Formulir ini merupakan simulasi master; jawaban tidak dikirim atau disimpan ke server.",
      criteria: [
        "Berusia 18 tahun atau lebih.",
        "Pernah menggunakan layanan Mitra Auto.",
        "Pernah melakukan servis, perawatan, atau perbaikan kendaraan di Mitra Auto."
      ],
      consent: "Saya telah membaca informasi di atas dan bersedia berpartisipasi secara sukarela dalam survei kepuasan pelanggan Mitra Auto."
    };
    const DEFAULT_ORGANIZER = {
      name: "MITRA AUTO",
      category: "BENGKEL MOBIL & AUTO SERVICE · YOGYAKARTA",
      responsible: {
        name: "Admin Mitra Auto (Contoh)",
        role: "Penanggung Jawab Survei"
      },
      contacts: {
        whatsapp: "6281364300500",
        email: "bang.allie@gmail.com",
        location: "Yogyakarta"
      }
    };
    const DEFAULT_ASSETS = {
      bannerImage: "",
      organizerLogo: ""
    };
    const DEFAULT_OPEN_GRAPH = {
      title: "",
      description: "",
      image: ""
    };
    const DEFAULT_RESPONDENT_EXPERIENCE = {
      opening:{
        enabled:true,
        purpose:"",
        estimatedMinutes:"",
        privacy:""
      },
      thankYou:{
        enabled:true,
        title:"Terima kasih atas partisipasi Anda!",
        message:"Jawaban Anda berhasil kami terima. Masukan yang Anda berikan sangat berarti bagi kami dan akan membantu proses evaluasi serta perbaikan ke depannya. Terima kasih telah meluangkan waktu untuk berpartisipasi.",
        websiteUrl:"",
        websiteButtonLabel:"Kembali ke website"
      },
      whatsappFollowUp:{
        enabled:false,
        purpose:"Pesan terima kasih atau informasi tindak lanjut terkait survei ini.",
        consentText:"Saya bersedia menerima ucapan terima kasih atau informasi tindak lanjut melalui WhatsApp.",
        message:"Terima kasih telah berpartisipasi. Jawaban Anda sangat membantu kami.",
        phoneRequired:false
      }
    };
    const SURVEY_FIELD_PATHS = {
      category:["survey","category"],
      title:["survey","title"],
      description:["survey","description"],
      surveyInfo:["survey","surveyInfo"],
      criteria:["survey","criteria"],
      consent:["survey","consent"],
      organizerName:["organizer","name"],
      organizerCategory:["organizer","category"],
      responsibleName:["organizer","responsible","name"],
      responsibleRole:["organizer","responsible","role"],
      whatsapp:["organizer","contacts","whatsapp"],
      email:["organizer","contacts","email"],
      location:["organizer","contacts","location"],
      bannerImage:["assets","bannerImage"],
      organizerLogo:["assets","organizerLogo"],
      openGraphTitle:["openGraph","title"],
      openGraphDescription:["openGraph","description"],
      openGraphImage:["openGraph","image"],
      openingEnabled:["respondentExperience","opening","enabled"],
      openingPurpose:["respondentExperience","opening","purpose"],
      openingEstimatedMinutes:["respondentExperience","opening","estimatedMinutes"],
      openingPrivacy:["respondentExperience","opening","privacy"],
      thankYouEnabled:["respondentExperience","thankYou","enabled"],
      thankYouTitle:["respondentExperience","thankYou","title"],
      thankYouMessage:["respondentExperience","thankYou","message"],
      thankYouWebsiteUrl:["respondentExperience","thankYou","websiteUrl"],
      thankYouWebsiteButtonLabel:["respondentExperience","thankYou","websiteButtonLabel"],
      whatsappFollowUpEnabled:["respondentExperience","whatsappFollowUp","enabled"],
      whatsappFollowUpPurpose:["respondentExperience","whatsappFollowUp","purpose"],
      whatsappFollowUpConsentText:["respondentExperience","whatsappFollowUp","consentText"],
      whatsappFollowUpMessage:["respondentExperience","whatsappFollowUp","message"],
      whatsappFollowUpPhoneRequired:["respondentExperience","whatsappFollowUp","phoneRequired"]
    };

    const MASTER_QUESTIONS = [
      {key:"first_visit",type:"yesno",q:"Apakah ini kunjungan pertama Anda ke Mitra Auto?"},
      {key:"last_service",type:"radio",q:"Layanan apa yang terakhir Anda gunakan di Mitra Auto?",opts:["Servis berkala","Ganti oli","Perbaikan mesin","Kelistrikan","AC mobil","Kaki-kaki dan rem","Lainnya"]},
      {key:"services",type:"checkbox",q:"Layanan apa saja yang pernah Anda gunakan di Mitra Auto?",opts:["Servis berkala","Ganti oli","Perbaikan mesin","Kelistrikan","AC mobil","Kaki-kaki dan rem","Lainnya"]},
      {key:"satisfaction",type:"scale",q:"Seberapa puas Anda terhadap pelayanan Mitra Auto secara keseluruhan?",opts:["1 · Sangat tidak puas","2 · Tidak puas","3 · Cukup puas","4 · Puas","5 · Sangat puas"]},
      {key:"staff_rating",type:"stars",q:"Bagaimana penilaian Anda terhadap keramahan petugas kami?"},
      {key:"reason",type:"choice_ae",q:"Apa alasan utama Anda memilih Mitra Auto?",opts:["A · Harga kompetitif","B · Lokasi strategis","C · Pelayanan ramah","D · Kualitas pengerjaan","E · Rekomendasi orang lain"]},
      {key:"vehicle",type:"select",q:"Apa merek kendaraan yang Anda gunakan?",opts:["Toyota","Honda","Suzuki","Mitsubishi","Daihatsu","Nissan","Hyundai","Wuling","Lainnya"]},
      {key:"promo",type:"toggle",q:"Apakah Anda bersedia menerima informasi promo dan pengingat servis?"},
      {key:"service_quality",type:"matrix",q:"Bagaimana penilaian Anda terhadap aspek pelayanan bengkel berikut?",rows:["Keramahan petugas","Kecepatan pelayanan","Kualitas pengerjaan","Kebersihan ruang tunggu"],cols:["Kurang","Cukup","Baik","Sangat baik"]},
      {key:"improvement",type:"ranking",q:"Urutkan aspek pelayanan yang menurut Anda paling perlu ditingkatkan.",opts:["Kecepatan pelayanan","Kualitas pengerjaan","Harga layanan","Fasilitas ruang tunggu"]},
      {key:"odometer",type:"input",inputType:"number",placeholder:"Contoh: 45000",q:"Berapa kilometer kendaraan Anda saat kunjungan terakhir?"},
      {key:"visit_proof",type:"datetimeupload",q:"Kapan kunjungan servis terakhir Anda? Unggah foto kendaraan atau bukti servis jika tersedia."}
    ];

    const listenerController = new AbortController();
    const listen = (target,type,handler,options) => target.addEventListener(type,handler,{...(options || {}),signal:listenerController.signal});
    const $ = id => root.querySelector("#" + id);
    const clone = value => JSON.parse(JSON.stringify(value));
    const isRecord = value => Boolean(value) && typeof value === "object" && !Array.isArray(value);
    const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, char => ({
      "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
    })[char]);

    function makeId() {
      if (window.crypto && typeof window.crypto.randomUUID === "function") return window.crypto.randomUUID();
      if (window.crypto && typeof window.crypto.getRandomValues === "function") {
        const bytes = new Uint8Array(16);
        window.crypto.getRandomValues(bytes);
        bytes[6] = (bytes[6] & 15) | 64;
        bytes[8] = (bytes[8] & 63) | 128;
        const hex = Array.from(bytes,value => value.toString(16).padStart(2,"0")).join("");
        return hex.slice(0,8) + "-" + hex.slice(8,12) + "-" + hex.slice(12,16) + "-" + hex.slice(16,20) + "-" + hex.slice(20);
      }
      return "id-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 14);
    }

    function defaultTypeSettings(seed) {
      const sampleOptions = seed.opts || [];
      const byType = {
        yesno:{options:["Ya","Tidak"]},
        radio:{options:["Pilihan 1","Pilihan 2"]},
        checkbox:{options:["Pilihan 1","Pilihan 2"]},
        scale:{options:["1 · Sangat rendah","2 · Rendah","3 · Sedang","4 · Tinggi","5 · Sangat tinggi"],min:1,max:5,minLabel:"Sangat rendah",maxLabel:"Sangat tinggi"},
        stars:{count:5},
        choice_ae:{options:["A · Pilihan pertama","B · Pilihan kedua","C · Pilihan ketiga","D · Pilihan keempat","E · Pilihan kelima"]},
        select:{options:["Pilihan 1","Pilihan 2"]},
        toggle:{label:"Ya, saya bersedia"},
        matrix:{rows:["Aspek 1","Aspek 2"],cols:["Kurang","Cukup","Baik","Sangat baik"]},
        ranking:{options:["Pilihan 1","Pilihan 2","Pilihan 3"]},
        input:{inputType:"text",placeholder:"Masukkan jawaban",min:"",max:""},
        datetimeupload:{includeDate:true,includeTime:true,allowUpload:true,dateMin:"",dateMax:""}
      };
      if (seed.type === "yesno") byType.yesno.options = ["Ya","Tidak"];
      if (["radio","checkbox","scale","choice_ae","select","ranking"].includes(seed.type) && sampleOptions.length) {
        byType[seed.type].options = sampleOptions.slice();
      }
      if (seed.type === "matrix") {
        if (Array.isArray(seed.rows)) byType.matrix.rows = seed.rows.slice();
        if (Array.isArray(seed.cols)) byType.matrix.cols = seed.cols.slice();
      }
      if (seed.type === "input") {
        byType.input.inputType = seed.inputType || "text";
        byType.input.placeholder = seed.placeholder || "Masukkan jawaban";
      }
      return byType;
    }

    function createQuestion(source) {
      const seed = source || {};
      const type = TYPE_NAMES[seed.type] ? seed.type : "radio";
      const q = {
        questionId:String(seed.questionId || seed.key || seed.id || makeId()),
        type,
        title:String(seed.q || seed.title || "Pertanyaan baru"),
        description:String(seed.description || ""),
        required:seed.required !== false,
        typeSettings:defaultTypeSettings({...seed,type})
      };
      return q;
    }

    function normalizeQuestion(source) {
      if (!source || typeof source !== "object" || Array.isArray(source)) {
        throw new Error("Setiap pertanyaan harus berupa objek.");
      }
      if (!TYPE_NAMES[source.type]) {
        throw new Error("Tipe pertanyaan tidak dikenal: " + String(source.type || "(kosong)") + ".");
      }
      if (typeof source.questionId !== "string" || !source.questionId.trim() || source.questionId !== source.questionId.trim()) {
        throw new Error("Setiap pertanyaan harus memiliki questionId.");
      }
      if (typeof source.title !== "string" || typeof source.description !== "string" || typeof source.required !== "boolean") {
        throw new Error("Struktur pertanyaan tidak lengkap untuk questionId " + source.questionId + ".");
      }
      if (source.typeSettings !== undefined && !isRecord(source.typeSettings)) {
        throw new Error("typeSettings harus berupa objek untuk questionId " + source.questionId + ".");
      }
      const q = createQuestion(source || {});
      const incoming = source.typeSettings || {};
      const arrayKeys = ["options","rows","cols"];
      const scalarKeys = ["min","max","minLabel","maxLabel","count","label","inputType","placeholder","includeDate","includeTime","allowUpload","dateMin","dateMax"];
      for (const type of Object.keys(q.typeSettings)) {
        const values = incoming[type];
        if (values === undefined) continue;
        if (!isRecord(values)) throw new Error("Setelan tipe " + type + " harus berupa objek.");
        for (const key of arrayKeys) {
          if (Object.prototype.hasOwnProperty.call(values,key)) {
            if (!Array.isArray(values[key])) throw new Error(type + "." + key + " harus berupa daftar.");
            q.typeSettings[type][key] = values[key].map(item => String(item));
          }
        }
        for (const key of scalarKeys) {
          if (!Object.prototype.hasOwnProperty.call(values,key)) continue;
          if (["includeDate","includeTime","allowUpload"].includes(key) && typeof values[key] !== "boolean") {
            throw new Error(type + "." + key + " harus berupa boolean.");
          }
          q.typeSettings[type][key] = values[key];
        }
      }
      return q;
    }

    function migrateLegacyConfig(source, surveyId, questionIds) {
      const raw = source && typeof source === "object" ? source : {};
      const legacySurvey = raw.survey && typeof raw.survey === "object" ? raw.survey : {};
      if (!Array.isArray(raw.questions)) {
        throw new Error("Konfigurasi lama harus berisi daftar questions.");
      }
      const questions = raw.questions.map(question => {
        const legacyId = String(question.questionId || question.id || question.key || "");
        let questionId;
        if (legacyId && questionIds && questionIds.has(legacyId)) {
          questionId = questionIds.get(legacyId);
        } else {
          questionId = makeId();
          if (legacyId && questionIds) questionIds.set(legacyId,questionId);
        }
        return {
          questionId,
          type:question.type,
          title:String(question.title || question.q || ""),
          description:String(question.description || ""),
          required:question.required !== false,
          typeSettings:question.typeSettings,
          opts:question.opts,
          rows:question.rows,
          cols:question.cols,
          inputType:question.inputType,
          placeholder:question.placeholder
        };
      });
      return {
        schemaVersion:SCHEMA_VERSION,
        surveyId:surveyId || makeId(),
        slug:"",
        survey:{
          category:["academic","business","organization"].includes(legacySurvey.category)
            ? legacySurvey.category
            : "organization",
          title:String(legacySurvey.title ?? DEFAULT_SURVEY.title),
          description:String(legacySurvey.description ?? DEFAULT_SURVEY.description),
          surveyInfo:String(legacySurvey.surveyInfo ?? DEFAULT_SURVEY.surveyInfo),
          criteria:Array.isArray(legacySurvey.criteria) ? legacySurvey.criteria.map(String) : clone(DEFAULT_SURVEY.criteria),
          consent:String(legacySurvey.consent ?? DEFAULT_SURVEY.consent)
        },
        organizer:{
          name:String(legacySurvey.organizerName ?? DEFAULT_ORGANIZER.name),
          category:String(legacySurvey.organizerCategory ?? DEFAULT_ORGANIZER.category),
          responsible:{
            name:String(legacySurvey.responsibleName ?? DEFAULT_ORGANIZER.responsible.name),
            role:String(legacySurvey.responsibleRole ?? DEFAULT_ORGANIZER.responsible.role)
          },
          contacts:{
            whatsapp:String(legacySurvey.whatsapp ?? DEFAULT_ORGANIZER.contacts.whatsapp),
            email:String(legacySurvey.email ?? DEFAULT_ORGANIZER.contacts.email),
            location:String(legacySurvey.location ?? DEFAULT_ORGANIZER.contacts.location)
          }
        },
        assets:{
          bannerImage:legacySurvey.bannerImage || "",
          organizerLogo:legacySurvey.organizerLogo || ""
        },
        openGraph:clone(DEFAULT_OPEN_GRAPH),
        publication:{latestPublishedVersionId:"",latestPublishedAt:""},
        questions
      };
    }

    function normalizeConfig(source) {
      if (!source || typeof source !== "object" || Array.isArray(source)) {
        throw new Error("Konfigurasi survei harus berupa objek.");
      }
      const schemaVersion = Number(source.schemaVersion);
      if (schemaVersion === 1) return normalizeConfig(migrateLegacyConfig(source));
      if (schemaVersion !== SCHEMA_VERSION) {
        throw new Error("Schema version tidak didukung: " + String(source.schemaVersion || "(kosong)") + ".");
      }
      if (typeof source.surveyId !== "string" || !source.surveyId.trim() || source.surveyId !== source.surveyId.trim()) {
        throw new Error("Konfigurasi harus memiliki surveyId.");
      }
      if (typeof source.slug !== "string") throw new Error("slug harus berupa teks.");
      if (!Array.isArray(source.questions)) {
        throw new Error("Konfigurasi harus berisi daftar questions.");
      }
      if (!isRecord(source.survey)) {
        throw new Error("Konfigurasi harus memiliki objek survey.");
      }
      if (!isRecord(source.organizer) || !isRecord(source.organizer.responsible) ||
          !isRecord(source.organizer.contacts) || !isRecord(source.assets) ||
          !isRecord(source.openGraph) || !isRecord(source.publication)) {
        throw new Error("Struktur organizer, assets, openGraph, atau publication tidak lengkap.");
      }
      if (!Array.isArray(source.survey.criteria)) throw new Error("survey.criteria harus berupa daftar.");
      const requiredStrings = [
        ["survey.title",source.survey.title],
        ["survey.description",source.survey.description],
        ["survey.surveyInfo",source.survey.surveyInfo],
        ["survey.consent",source.survey.consent],
        ["organizer.name",source.organizer.name],
        ["organizer.category",source.organizer.category],
        ["organizer.responsible.name",source.organizer.responsible.name],
        ["organizer.responsible.role",source.organizer.responsible.role],
        ["organizer.contacts.whatsapp",source.organizer.contacts.whatsapp],
        ["organizer.contacts.email",source.organizer.contacts.email],
        ["organizer.contacts.location",source.organizer.contacts.location],
        ["openGraph.title",source.openGraph.title],
        ["openGraph.description",source.openGraph.description],
        ["openGraph.image",source.openGraph.image],
        ["publication.latestPublishedVersionId",source.publication.latestPublishedVersionId],
        ["publication.latestPublishedAt",source.publication.latestPublishedAt]
      ];
      for (const [field,value] of requiredStrings) {
        if (typeof value !== "string") throw new Error(field + " harus berupa teks.");
      }

      const incomingSurvey = source.survey && typeof source.survey === "object" ? source.survey : {};
      if (incomingSurvey.category !== undefined &&
          !["academic","business","organization"].includes(incomingSurvey.category)) {
        throw new Error("survey.category harus academic, business, atau organization.");
      }
      const survey = {...clone(DEFAULT_SURVEY), ...incomingSurvey};
      survey.category = incomingSurvey.category || "organization";
      survey.criteria = Array.isArray(incomingSurvey.criteria)
        ? incomingSurvey.criteria.map(item => String(item))
        : clone(DEFAULT_SURVEY.criteria);
      for (const key of ["category","title","description","surveyInfo","consent"]) {
        survey[key] = String(survey[key] ?? "");
      }

      const incomingOrganizer = source.organizer && typeof source.organizer === "object" ? source.organizer : {};
      const organizer = {
        ...clone(DEFAULT_ORGANIZER),
        ...incomingOrganizer,
        responsible:{
          ...clone(DEFAULT_ORGANIZER.responsible),
          ...(incomingOrganizer.responsible || {})
        },
        contacts:{
          ...clone(DEFAULT_ORGANIZER.contacts),
          ...(incomingOrganizer.contacts || {})
        }
      };
      for (const key of ["name","category"]) organizer[key] = String(organizer[key] ?? "");
      for (const key of ["name","role"]) organizer.responsible[key] = String(organizer.responsible[key] ?? "");
      for (const key of ["whatsapp","email","location"]) organizer.contacts[key] = String(organizer.contacts[key] ?? "");

      const incomingAssets = source.assets && typeof source.assets === "object" ? source.assets : {};
      const assets = {...clone(DEFAULT_ASSETS), ...incomingAssets};
      for (const key of Object.keys(DEFAULT_ASSETS)) {
        if (assets[key] && !validImageData(assets[key])) throw new Error("Format aset " + key + " tidak valid.");
        assets[key] = assets[key] || "";
      }

      const incomingOpenGraph = source.openGraph && typeof source.openGraph === "object" ? source.openGraph : {};
      const openGraph = {...clone(DEFAULT_OPEN_GRAPH), ...incomingOpenGraph};
      for (const key of Object.keys(DEFAULT_OPEN_GRAPH)) openGraph[key] = String(openGraph[key] ?? "");

      const incomingPublication = source.publication && typeof source.publication === "object" ? source.publication : {};
      const publication = {
        latestPublishedVersionId:String(incomingPublication.latestPublishedVersionId || ""),
        latestPublishedAt:String(incomingPublication.latestPublishedAt || "")
      };
      const incomingExperience = source.respondentExperience === undefined
        ? {}
        : source.respondentExperience;
      if (!isRecord(incomingExperience)) {
        throw new Error("respondentExperience harus berupa objek.");
      }
      const respondentExperience = {};
      for (const [section, defaults] of Object.entries(DEFAULT_RESPONDENT_EXPERIENCE)) {
        const incoming = incomingExperience[section] === undefined
          ? {}
          : incomingExperience[section];
        if (!isRecord(incoming)) {
          throw new Error("respondentExperience." + section + " harus berupa objek.");
        }
        respondentExperience[section] = {...clone(defaults), ...incoming};
        for (const [key, defaultValue] of Object.entries(defaults)) {
          const value = respondentExperience[section][key];
          if (typeof defaultValue === "boolean" && typeof value !== "boolean") {
            throw new Error("respondentExperience." + section + "." + key + " harus berupa boolean.");
          }
          if (typeof defaultValue === "string") {
            respondentExperience[section][key] = String(value ?? "");
          }
        }
      }
      if (respondentExperience.opening.estimatedMinutes &&
          !/^[1-9]\d{0,2}$/.test(respondentExperience.opening.estimatedMinutes)) {
        throw new Error("Estimasi waktu pengisian harus berupa angka menit yang positif.");
      }
      const questions = source.questions.map(normalizeQuestion);
      const questionIds = new Set();
      for (const question of questions) {
        if (questionIds.has(question.questionId)) throw new Error("questionId duplikat: " + question.questionId + ".");
        questionIds.add(question.questionId);
      }

      return {
        schemaVersion:SCHEMA_VERSION,
        surveyId:source.surveyId.trim(),
        slug:String(source.slug || ""),
        survey,
        organizer,
        assets,
        questions,
        publication,
        openGraph,
        respondentExperience
      };
    }

    function validImageData(value) {
      return typeof value === "string" && /^data:image\/(png|jpeg|webp|gif);base64,/i.test(value) ? value : "";
    }

    function freshState() {
      const config = createEmptySurveyConfig();
      return {
        schemaVersion:SCHEMA_VERSION,
        activeSurveyId:config.surveyId,
        surveys:[{surveyId:config.surveyId,draft:config,publishedVersions:[]}]
      };
    }

    function createEmptySurveyConfig() {
      return normalizeConfig({
        schemaVersion:SCHEMA_VERSION,
        surveyId:makeId(),
        slug:"",
        survey:{category:"organization",title:"",description:"",surveyInfo:"",criteria:[],consent:""},
        organizer:{
          name:"Penyelenggara survei",
          category:"",
          responsible:{name:"Penanggung jawab",role:"Penanggung jawab survei"},
          contacts:{whatsapp:"",email:"",location:""}
        },
        assets:clone(DEFAULT_ASSETS),
        questions:[],
        publication:{latestPublishedVersionId:"",latestPublishedAt:""},
        openGraph:clone(DEFAULT_OPEN_GRAPH)
      });
    }

    function createInitialSurveyConfig() {
      const config = normalizeConfig({
        schemaVersion:SCHEMA_VERSION,
        surveyId:makeId(),
        slug:"",
        survey:clone(DEFAULT_SURVEY),
        organizer:clone(DEFAULT_ORGANIZER),
        assets:clone(DEFAULT_ASSETS),
        questions:MASTER_QUESTIONS.map(question => createQuestion({...question,questionId:makeId()})),
        publication:{latestPublishedVersionId:"",latestPublishedAt:""},
        openGraph:clone(DEFAULT_OPEN_GRAPH)
      });
      return config;
    }

    function normalizeVersion(item,index,surveyId) {
      if (!item || typeof item !== "object") throw new Error("Data versi publikasi tidak valid.");
      const config = normalizeConfig(item.config);
      if (config.surveyId !== surveyId) throw new Error("Versi publikasi harus menggunakan surveyId yang sama.");
      if (typeof item.versionId !== "string" || !item.versionId.trim()) throw new Error("Setiap versi Published harus memiliki versionId.");
      const versionNumber = Number(item.versionNumber);
      if (!Number.isInteger(versionNumber) || versionNumber < 1) throw new Error("versionNumber harus berupa bilangan bulat positif.");
      return {
        versionId:item.versionId,
        versionNumber,
        publishedAt:String(item.publishedAt || ""),
        config
      };
    }

    function normalizeState(raw) {
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("Data penyimpanan survei tidak valid.");
      if (Number(raw.schemaVersion) === 1) return migrateLegacyState(raw);
      if (Number(raw.schemaVersion) !== SCHEMA_VERSION) {
        throw new Error("Schema version penyimpanan tidak didukung: " + String(raw.schemaVersion || "(kosong)") + ".");
      }
      if (!Array.isArray(raw.surveys) || raw.surveys.length === 0) throw new Error("Penyimpanan harus memiliki setidaknya satu survei.");
      const surveyIds = new Set();
      const allVersionIds = new Set();
      const allQuestionIds = new Map();
      const surveys = raw.surveys.map(item => {
        if (!item || typeof item.surveyId !== "string" || !item.surveyId.trim()) throw new Error("Setiap survei harus memiliki surveyId.");
        if (surveyIds.has(item.surveyId)) throw new Error("surveyId duplikat: " + item.surveyId + ".");
        surveyIds.add(item.surveyId);
        const draft = normalizeConfig(item.draft);
        if (draft.surveyId !== item.surveyId) throw new Error("surveyId draft tidak sesuai dengan survei induk.");
        if (item.publishedVersions !== undefined && !Array.isArray(item.publishedVersions)) {
          throw new Error("publishedVersions harus berupa daftar.");
        }
        const versions = Array.isArray(item.publishedVersions)
          ? item.publishedVersions.map((version,index) => normalizeVersion(version,index,item.surveyId))
          : [];
        const versionIds = new Set();
        const versionNumbers = new Set();
        versions.forEach(version => {
          if (!version.versionId) throw new Error("Setiap versi Published harus memiliki versionId.");
          if (versionIds.has(version.versionId) || allVersionIds.has(version.versionId)) {
            throw new Error("versionId duplikat: " + version.versionId + ".");
          }
          if (versionNumbers.has(version.versionNumber)) throw new Error("versionNumber duplikat pada survei " + item.surveyId + ".");
          if (version.config.publication.latestPublishedVersionId !== version.versionId) {
            throw new Error("Metadata publikasi tidak cocok dengan versionId " + version.versionId + ".");
          }
          versionIds.add(version.versionId);
          versionNumbers.add(version.versionNumber);
          allVersionIds.add(version.versionId);
        });
        const surveyQuestionIds = [
          ...draft.questions,
          ...versions.flatMap(version => version.config.questions)
        ];
        surveyQuestionIds.forEach(question => {
          const ownerSurveyId = allQuestionIds.get(question.questionId);
          if (ownerSurveyId && ownerSurveyId !== item.surveyId) {
            throw new Error("questionId digunakan oleh lebih dari satu survei: " + question.questionId + ".");
          }
          allQuestionIds.set(question.questionId,item.surveyId);
        });
        if (draft.publication.latestPublishedVersionId && !versionIds.has(draft.publication.latestPublishedVersionId)) {
          throw new Error("Draft merujuk ke versionId Published yang tidak tersedia.");
        }
        return {surveyId:item.surveyId,draft,publishedVersions:versions};
      });
      if (typeof raw.activeSurveyId !== "string" || !surveyIds.has(raw.activeSurveyId)) {
        throw new Error("activeSurveyId tidak merujuk ke survei yang tersedia.");
      }
      return {
        schemaVersion:SCHEMA_VERSION,
        activeSurveyId:raw.activeSurveyId,
        surveys
      };
    }

    function migrateLegacyState(raw) {
      const legacyState = raw && typeof raw === "object" ? raw : {};
      const legacyDraft = legacyState.draft || legacyState;
      const surveyId = makeId();
      const questionIds = new Map();
      const draft = normalizeConfig(migrateLegacyConfig(legacyDraft,surveyId,questionIds));
      const versions = Array.isArray(legacyState.publishedVersions) ? legacyState.publishedVersions.map((item,index) => {
        const versionId = makeId();
        const config = normalizeConfig(migrateLegacyConfig(item.config || {},surveyId,questionIds));
        config.publication = {
          latestPublishedVersionId:versionId,
          latestPublishedAt:String(item.publishedAt || "")
        };
        return {
          versionId,
          versionNumber:Number(item.number) || index + 1,
          publishedAt:String(item.publishedAt || ""),
          config
        };
      }) : [];
      const latest = versions[versions.length - 1];
      if (latest) {
        draft.publication = {
          latestPublishedVersionId:latest.versionId,
          latestPublishedAt:latest.publishedAt
        };
      }
      return {
        schemaVersion:SCHEMA_VERSION,
        activeSurveyId:surveyId,
        surveys:[{surveyId,draft,publishedVersions:versions}]
      };
    }

    function readSavedState() {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        needsStatePersist = true;
        return freshState();
      }
      const state = JSON.parse(raw);
      const normalized = normalizeState(state);
      hasStoredState = true;
      if (Number(state.schemaVersion) === 1) needsStatePersist = true;
      return normalized;
    }

    let appState;
    let needsStatePersist = false;
    let hasStoredState = false;
    let selectedQuestionId = "";
    let toastTimer = 0;
    let saveTimer = 0;
    let previewHandle = null;
    let bannerGalleryHandle = null;
    let savingOnline = false;
    let publishing = false;
    let activeTab = "questions";
    let dragQuestionId = "";
    let onlineUser = null;
    let onlineOrganizations = [];
    let activeOrganizationId = "";
    try {
      appState = readSavedState();
    } catch (error) {
      needsStatePersist = false;
      appState = freshState();
      showToast("Draft tersimpan tidak dapat dibaca: " + error.message, true);
    }

    function activeSurveyRecord() {
      return appState.surveys.find(item => item.surveyId === appState.activeSurveyId);
    }
    function model() { return activeSurveyRecord().draft; }
    function questionById(id) { return model().questions.find(question => question.questionId === id); }
    function selectedQuestion() { return questionById(selectedQuestionId); }

    function showToast(message, isError) {
      const toast = $("toast");
      toast.textContent = message;
      toast.classList.toggle("error", Boolean(isError));
      toast.classList.remove("hidden");
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => toast.classList.add("hidden"), 3600);
    }

    function setSaveMessage(message, isError) {
      const status = $("statusPill");
      const label = isError || /^Gagal/.test(message)
        ? "Gagal menyimpan"
        : /sedang disimpan|Menyimpan/.test(message)
          ? "Menyimpan..."
          : /online/i.test(message)
            ? "Tersimpan online"
            : /lokal/i.test(message)
              ? "Tersimpan di perangkat ini"
              : message;
      status.textContent = label;
      status.dataset.state = isError ? "error" : label;
      status.title = /lokal/i.test(message)
        ? "Draft tersimpan di perangkat ini."
        : message;
      status.setAttribute("aria-label", "Status penyimpanan: " + label);
      status.classList.toggle("is-error", Boolean(isError));
    }

    function setOnlineMessage(message, isError) {
      const status = $("onlineMessage");
      status.textContent = message;
      status.classList.toggle("error", Boolean(isError));
    }

    function renderOnlineAccount() {
      const signedIn = Boolean(onlineUser);
      $("loginFields").classList.toggle("hidden", signedIn);
      const hasOrganizations = onlineOrganizations.length > 0;
      $("organizationPicker").classList.toggle("hidden", !signedIn || !hasOrganizations);
      $("organizationCreate").classList.toggle("hidden", !signedIn || hasOrganizations);
      $("onlineSignUp").classList.toggle("hidden", signedIn);
      $("onlineRecover").classList.toggle("hidden", signedIn);
      $("onlineLogout").classList.toggle("hidden", !signedIn);
      $("onlineSubmit").textContent = signedIn ? "Gunakan organisasi" : "Masuk";
      $("onlineEmail").required = false;
      $("onlinePassword").required = false;
      $("onlineSubmit").disabled = signedIn && !hasOrganizations;
      $("accountBtn").textContent = signedIn ? "Akun tersambung" : "Masuk / buat akun";

      const select = $("organizationSelect");
      select.required = signedIn && hasOrganizations;
      select.disabled = !signedIn || !hasOrganizations;
      select.replaceChildren();
      onlineOrganizations.forEach(organization => {
        const option = document.createElement("option");
        option.value = organization.id;
        option.textContent = `${organization.name} · ${organization.role}`;
        select.appendChild(option);
      });
      if (activeOrganizationId && onlineOrganizations.some(item => item.id === activeOrganizationId)) {
        select.value = activeOrganizationId;
      }
    }

    async function openOnlineDialog() {
      $("onlineDialog").classList.remove("hidden");
      setOnlineMessage("");
      if (!OnlineApi.isConfigured()) {
        setOnlineMessage("Supabase belum siap. Atur URL dan publishable key di assets/js/config.js sebelum login online.", true);
        renderOnlineAccount();
        return;
      }
      try {
        onlineUser = await OnlineApi.getUser();
        onlineOrganizations = onlineUser ? await OnlineApi.listOrganizations() : [];
        renderOnlineAccount();
        if (onlineUser && !onlineOrganizations.length) {
          setOnlineMessage("Akun ini belum memiliki organisasi. Buat organisasi untuk mulai menyimpan survei.", false);
        }
      } catch (error) {
        if (onlineUser) renderOnlineAccount();
        setOnlineMessage(OnlineApi.authMessage(error, "general"), true);
      }
    }

    function currentOrganization() {
      return onlineOrganizations.find(item => item.id === activeOrganizationId) || null;
    }

    async function requireOnlineOrganization() {
      if (!OnlineApi.isConfigured()) {
        showToast("Supabase belum dikonfigurasi. Draft lokal tetap tersimpan.", true);
        openOnlineDialog();
        return null;
      }
      if (!onlineUser || !currentOrganization()) {
        showToast("Masuk dan pilih organisasi terlebih dahulu.", true);
        openOnlineDialog();
        return null;
      }
      return currentOrganization();
    }

    function latestPublished() {
      const versions = activeSurveyRecord().publishedVersions;
      return versions[versions.length - 1] || null;
    }

    function refreshHeader() {
      renderSurveySelector();
      const title = $("headerSurveyTitle");
      const nextTitle = model().survey.title || "";
      if (title.value !== nextTitle && document.activeElement !== title) title.value = nextTitle;
    }

    function persistState(showSuccess) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
        setSaveMessage("Tersimpan lokal");
        if (showSuccess) showToast("Draft berhasil disimpan di browser ini.");
        refreshHeader();
        return true;
      } catch (error) {
        setSaveMessage("Gagal menyimpan", true);
        showToast("Gagal menyimpan draft lokal. Periksa ruang penyimpanan browser.", true);
        return false;
      }
    }

    function scheduleSave() {
      refreshHeader();
      setSaveMessage("Menyimpan...");
      window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(() => {
        saveTimer = 0;
        persistState(false);
      }, 500);
      if (!$("previewMode").classList.contains("hidden")) mountPreview();
    }

    function renderTabs(active) {
      activeTab = active;
      root.querySelectorAll("[data-tab]").forEach(button => {
        button.setAttribute("aria-selected", String(button.dataset.tab === active));
      });
      $("questionsView").classList.toggle("hidden", active !== "questions");
      $("answersView").classList.toggle("hidden", active !== "answers");
      $("settingsView").classList.toggle("hidden", active !== "settings");
    }

    function responseValue(question, value) {
      if (value === null || value === undefined || value === "") return "Belum dijawab";
      if (question && question.type === "datetimeupload" && value && typeof value === "object") {
        const parts = [];
        if (value.date) {
          const match = String(value.date).match(/^(\d{4})-(\d{2})-(\d{2})$/);
          parts.push("Tanggal: " + (match ? `${match[3]}/${match[2]}/${match[1]}` : String(value.date)));
        }
        if (value.time) parts.push("Waktu: " + String(value.time));
        if (value.file) parts.push("Nama berkas: " + String(value.file) + " (berkas tidak diunggah)");
        return parts.join("\n") || "Belum dijawab";
      }
      if (typeof value === "boolean") return value ? "Ya" : "Tidak";
      if (Array.isArray(value)) return value.length ? value.map(String).join(", ") : "Belum dijawab";
      if (value && typeof value === "object") {
        return Object.entries(value).map(([key, item]) => `${key}: ${responseValue(null, item)}`).join("\n");
      }
      return String(value);
    }

    function answerActionButton(label, action) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn secondary";
      button.textContent = label;
      button.addEventListener("click", action);
      return button;
    }

    function renderAnswersMessage(message, actionLabel, action) {
      const content = $("answersContent");
      content.replaceChildren();
      const card = document.createElement("section");
      card.className = "answers-card";
      const paragraph = document.createElement("p");
      paragraph.textContent = message;
      card.appendChild(paragraph);
      if (actionLabel && action) card.appendChild(answerActionButton(actionLabel, action));
      content.appendChild(card);
    }

    async function loadAnswers() {
      const content = $("answersContent");
      if (!onlineUser) {
        renderAnswersMessage("Masuk untuk melihat jumlah dan jawaban yang benar-benar tersimpan online.", "Masuk", openOnlineDialog);
        return;
      }
      const organization = currentOrganization();
      if (!organization) {
        renderAnswersMessage(
          onlineOrganizations.length
            ? "Pilih organisasi untuk melihat jawaban surveinya."
            : "Akun ini belum memiliki organisasi untuk menyimpan survei.",
          onlineOrganizations.length ? "Pilih organisasi" : "Atur akun",
          openOnlineDialog
        );
        return;
      }

      content.replaceChildren();
      const loading = document.createElement("p");
      loading.className = "answers-loading";
      loading.textContent = "Memuat jumlah dan jawaban tersimpan...";
      content.appendChild(loading);
      try {
        const surveys = await OnlineApi.listSurveys(organization.id);
        if (!surveys.some(survey => survey.id === model().surveyId)) {
          renderAnswersMessage("Survei ini belum disimpan online. Simpan atau terbitkan survei untuk mulai mengelola jawaban.");
          return;
        }
        const [count, responses] = await Promise.all([
          OnlineApi.countResponses(model().surveyId),
          OnlineApi.listResponses(model().surveyId)
        ]);
        content.replaceChildren();
        const heading = document.createElement("div");
        heading.className = "answers-heading";
        const title = document.createElement("h2");
        title.textContent = "Jawaban masuk";
        const total = document.createElement("p");
        total.className = "answers-count";
        total.textContent = count + " jawaban";
        heading.append(title, total);
        content.appendChild(heading);
        if (!count) {
          const empty = document.createElement("section");
          empty.className = "answers-card";
          const message = document.createElement("p");
          message.textContent = "Belum ada jawaban yang masuk. Bagikan survei Anda untuk mulai mengumpulkan respons.";
          empty.appendChild(message);
          content.appendChild(empty);
          return;
        }
        responses.forEach(response => {
          const detail = document.createElement("details");
          detail.className = "answers-response";
          const summary = document.createElement("summary");
          const submittedAt = response.submitted_at ? new Date(response.submitted_at) : null;
          const date = submittedAt && !Number.isNaN(submittedAt.getTime())
            ? submittedAt.toLocaleString("id-ID")
            : "Waktu pengiriman tidak tersedia";
          summary.textContent = `${date} · Versi ${response.version_number || "tidak diketahui"}`;
          detail.appendChild(summary);
          const list = document.createElement("dl");
          list.className = "answers-response__list";
          const questions = Array.isArray(response.snapshot?.questions) ? response.snapshot.questions : [];
          const titles = new Map(questions.map((question, index) => [
            question.questionId,
            `${index + 1}. ${question.title || "Pertanyaan"}`
          ]));
          Object.entries(response.answers || {}).forEach(([questionId, answer]) => {
            const term = document.createElement("dt");
            term.textContent = titles.get(questionId) || "Pertanyaan";
            const value = document.createElement("dd");
            const question = questions.find(item => item.questionId === questionId);
            value.textContent = responseValue(question, answer);
            list.append(term, value);
          });
          detail.appendChild(list);
          content.appendChild(detail);
        });
        if (!responses.length) {
          const note = document.createElement("p");
          note.className = "answers-note";
          note.textContent = "Jumlah jawaban berasal dari data tersimpan. Detail belum tersedia untuk ditampilkan.";
          content.appendChild(note);
        }
        if (count > responses.length) {
          const note = document.createElement("p");
          note.className = "answers-note";
          note.textContent = `Menampilkan ${responses.length} jawaban terbaru dari ${count}.`;
          content.appendChild(note);
        }
      } catch (error) {
        renderAnswersMessage("Jawaban gagal dimuat. " + OnlineApi.authMessage(error, "general"));
      }
    }

    function renderQuestionList() {
      const list = $("questionList");
      $("questionCount").textContent = "(" + model().questions.length + ")";
      if (!model().questions.length) {
        list.innerHTML = '<div class="empty-state"><strong>Mulai dengan satu pertanyaan</strong><span>Contoh: Apa yang ingin Anda ketahui dari responden?</span></div>';
        return;
      }
      list.innerHTML = model().questions.map((question,index) => {
        const isSelected = question.questionId === selectedQuestionId;
        return `
        <article class="question-row ${isSelected ? "selected" : ""}" draggable="true" data-question-id="${escapeHTML(question.questionId)}">
          <div class="question-row-main">
            <div class="question-row-heading">
              <span class="drag-handle" aria-label="Geser pertanyaan" title="Geser untuk mengurutkan"><i class="bi bi-grip-vertical" aria-hidden="true"></i></span>
              <button class="question-row-select" type="button" data-action="edit" data-id="${escapeHTML(question.questionId)}" aria-expanded="${isSelected}">
                <strong>${index + 1}. ${escapeHTML(question.title || "Pertanyaan tanpa judul")}</strong>
                <small>${escapeHTML(TYPE_NAMES[question.type] || question.type)} · ${question.required ? "Wajib dijawab" : "Opsional"}</small>
              </button>
            </div>
            <div class="question-row-actions" aria-label="Tindakan pertanyaan">
              <button class="icon-button" type="button" data-action="${isSelected ? "close-edit" : "edit"}" data-id="${escapeHTML(question.questionId)}" title="${isSelected ? "Selesai mengedit" : "Edit pertanyaan"}" aria-label="${isSelected ? "Selesai mengedit pertanyaan" : "Edit pertanyaan " + (index + 1)}"><i class="bi ${isSelected ? "bi-check-lg" : "bi-pencil"}" aria-hidden="true"></i><span class="question-action-label">${isSelected ? "Selesai" : "Edit"}</span></button>
              <button class="icon-button" type="button" data-action="duplicate" data-id="${escapeHTML(question.questionId)}" title="Duplikat" aria-label="Duplikat pertanyaan ${index + 1}"><i class="bi bi-copy" aria-hidden="true"></i><span class="question-action-label">Salin</span></button>
              <button class="icon-button" type="button" data-action="move-up" data-id="${escapeHTML(question.questionId)}" title="Naikkan" aria-label="Naikkan pertanyaan ${index + 1}" ${index === 0 ? "disabled" : ""}><i class="bi bi-arrow-up" aria-hidden="true"></i><span class="question-action-label">Naik</span></button>
              <button class="icon-button" type="button" data-action="move-down" data-id="${escapeHTML(question.questionId)}" title="Turunkan" aria-label="Turunkan pertanyaan ${index + 1}" ${index === model().questions.length - 1 ? "disabled" : ""}><i class="bi bi-arrow-down" aria-hidden="true"></i><span class="question-action-label">Turun</span></button>
              <button class="icon-button danger-action" type="button" data-action="delete" data-id="${escapeHTML(question.questionId)}" title="Hapus" aria-label="Hapus pertanyaan ${index + 1}"><i class="bi bi-trash3" aria-hidden="true"></i><span class="question-action-label">Hapus</span></button>
            </div>
            <div class="question-row-editor" data-question-editor="${escapeHTML(question.questionId)}" ${question.questionId === selectedQuestionId ? "" : "hidden"}></div>
          </div>
        </article>
      `;
      }).join("");
    }

    function textField(label, value, field, options) {
      const opts = options || {};
      const id = "field-" + field.replace(/[^a-z0-9-]/gi,"-");
      const required = opts.required ? " required" : "";
      const help = opts.help ? `<small>${escapeHTML(opts.help)}</small>` : "";
      if (opts.textarea) {
        const rows = opts.rows ? ` rows="${opts.rows}"` : "";
        return `<div class="field ${opts.span ? "span-2" : ""}"><label for="${id}">${escapeHTML(label)}</label><textarea id="${id}" data-q-field="${field}"${rows}${required}>${escapeHTML(value)}</textarea>${help}</div>`;
      }
      return `<div class="field ${opts.span ? "span-2" : ""}"><label for="${id}">${escapeHTML(label)}</label><input id="${id}" type="${opts.type || "text"}" value="${escapeHTML(value)}" data-q-field="${field}"${required}>${help}</div>`;
    }

    function arrayEditor(q, type, key, label, values) {
      const rows = Array.isArray(values) ? values : [];
      return `
        <div class="setting-section">
          <h3>${escapeHTML(label)}</h3>
          <div class="options-editor">
            ${rows.map((value,index) => `
              <div class="option-edit-row">
                <span class="option-index">${index + 1}</span>
                <input class="text-control" type="text" value="${escapeHTML(value)}" data-array-type="${type}" data-array-key="${key}" data-array-index="${index}" aria-label="${escapeHTML(label)} ${index + 1}">
                <button class="icon-button danger-action" type="button" data-action="remove-option" data-type="${type}" data-key="${key}" data-index="${index}" aria-label="Hapus ${escapeHTML(label)} ${index + 1}" title="Hapus pilihan"><i class="bi bi-x-lg" aria-hidden="true"></i></button>
              </div>
            `).join("")}
          </div>
          <button class="btn secondary small" type="button" data-action="add-option" data-type="${type}" data-key="${key}"><i class="bi bi-plus" aria-hidden="true"></i> Tambah baris</button>
        </div>
      `;
    }

    function settingNumber(label, type, key, value, min, max) {
      return `<div class="field"><label>${escapeHTML(label)}</label><input type="number" min="${min ?? ""}" max="${max ?? ""}" value="${escapeHTML(value)}" data-setting-type="${type}" data-setting-key="${key}"></div>`;
    }

    function settingText(label, type, key, value, options) {
      const opts = options || {};
      return `<div class="field ${opts.span ? "span-2" : ""}"><label>${escapeHTML(label)}</label><input type="${opts.type || "text"}" value="${escapeHTML(value)}" data-setting-type="${type}" data-setting-key="${key}" ${opts.placeholder ? `placeholder="${escapeHTML(opts.placeholder)}"` : ""}></div>`;
    }

    function settingSelect(label, type, key, value, items) {
      return `<div class="field"><label>${escapeHTML(label)}</label><select data-setting-type="${type}" data-setting-key="${key}">${items.map(item => `<option value="${escapeHTML(item[0])}" ${item[0] === value ? "selected" : ""}>${escapeHTML(item[1])}</option>`).join("")}</select></div>`;
    }

    function settingCheck(label, type, key, checked) {
      return `<label class="toggle-line"><input type="checkbox" data-setting-type="${type}" data-setting-key="${key}" ${checked ? "checked" : ""}><span>${escapeHTML(label)}</span></label>`;
    }

    function renderTypeSettings(question) {
      const type = question.type;
      const config = question.typeSettings[type];
      if (OPTION_TYPES.includes(type)) {
        let output = arrayEditor(question,type,"options",type === "scale" ? "Label skala" : type === "ranking" ? "Item yang diurutkan" : "Pilihan jawaban",config.options);
        if (type === "scale") {
          output += `<div class="setting-section"><h3>Batas dan label skala</h3><div class="form-grid">${settingNumber("Nilai minimum",type,"min",config.min,0,100)}${settingNumber("Nilai maksimum",type,"max",config.max,1,100)}${settingText("Label nilai minimum",type,"minLabel",config.minLabel)}${settingText("Label nilai maksimum",type,"maxLabel",config.maxLabel)}</div><p class="help">Daftar label di atas tetap menjadi pilihan yang ditampilkan responden.</p></div>`;
        }
        return output;
      }
      if (type === "stars") {
        return `<div class="setting-section"><h3>Pengaturan rating bintang</h3>${settingNumber("Jumlah bintang",type,"count",config.count,1,10)}<p class="help">Jumlah bintang yang ditampilkan pada preview responden.</p></div>`;
      }
      if (type === "toggle") {
        return `<div class="setting-section"><h3>Label persetujuan</h3>${settingText("Teks pilihan",type,"label",config.label,{span:true})}</div>`;
      }
      if (type === "matrix") {
        return arrayEditor(question,type,"rows","Aspek / baris",config.rows) + arrayEditor(question,type,"cols","Label skala / kolom",config.cols);
      }
      if (type === "input") {
        return `<div class="setting-section"><h3>Pengaturan jawaban</h3><div class="form-grid">${settingSelect("Jenis input",type,"inputType",config.inputType,[["text","Teks"],["number","Angka"]])}${settingText("Placeholder",type,"placeholder",config.placeholder)}${settingNumber("Batas minimum",type,"min",config.min,"","")}${settingNumber("Batas maksimum",type,"max",config.max,"","")}</div><p class="help">Batas minimum dan maksimum opsional.</p></div>`;
      }
      if (type === "datetimeupload") {
        return `<div class="setting-section"><h3>Komponen tanggal, waktu, dan file</h3>${settingCheck("Minta tanggal",type,"includeDate",config.includeDate)}${settingCheck("Minta waktu",type,"includeTime",config.includeTime)}${settingCheck("Izinkan unggah file",type,"allowUpload",config.allowUpload)}<div class="form-grid">${settingText("Tanggal paling awal",type,"dateMin",config.dateMin,{type:"date"})}${settingText("Tanggal paling akhir",type,"dateMax",config.dateMax,{type:"date"})}</div><p class="help">File bersifat opsional pada pola master.</p></div>`;
      }
      return '<p class="help">Tipe ini tidak memiliki pengaturan tambahan.</p>';
    }

    function renderQuestionEditor() {
      const question = selectedQuestion();
      const editors = root.querySelectorAll("[data-question-editor]");
      editors.forEach(editor => {
        editor.hidden = true;
        editor.replaceChildren();
      });
      if (!question) {
        return;
      }
      const editor = Array.from(editors).find(item => item.dataset.questionEditor === question.questionId);
      if (!editor) return;
      editor.hidden = false;
      editor.innerHTML = `
        <div class="editor-heading">
          <div><h3>Edit pertanyaan ${model().questions.indexOf(question) + 1}</h3><p>Perubahan tersimpan otomatis sebagai draft lokal.</p></div>
        </div>
        ${textField("Teks pertanyaan",question.title,"title",{textarea:true,required:true})}
        ${textField("Deskripsi / petunjuk",question.description,"description",{textarea:true,rows:1})}
        <div class="form-grid">
          <div class="field"><label for="question-type">Jenis pertanyaan</label><select id="question-type" data-q-field="type">${QUESTION_TYPES.map(item => `<option value="${item[0]}" ${question.type === item[0] ? "selected" : ""}>${escapeHTML(item[1])}</option>`).join("")}</select></div>
          <div class="field"><span class="field-label">Status jawaban</span><label class="toggle-line" style="margin:4px 0 0"><input type="checkbox" data-q-field="required" ${question.required ? "checked" : ""}><span>Pertanyaan wajib dijawab</span></label></div>
        </div>
        ${renderTypeSettings(question)}
      `;
    }

    function imageThumb(src, label, logo) {
      return `<div class="image-thumb ${logo ? "logo-thumb" : ""}">${src ? `<img src="${escapeHTML(src)}" alt="${escapeHTML(label)}">` : escapeHTML(label)}</div>`;
    }

    function renderSurveySettings() {
      const config = model();
      const survey = config.survey;
      const organizer = config.organizer;
      const assets = config.assets;
      const openGraph = config.openGraph;
      if (bannerGalleryHandle) {
        bannerGalleryHandle.destroy();
        bannerGalleryHandle = null;
      }
      $("surveySettings").innerHTML = `
        <section class="settings-card full">
          <h3>Informasi survei</h3>
          <div class="form-grid">
            <div class="field"><label for="survey-category">Kategori survei</label><select id="survey-category" data-survey-field="category"><option value="academic" ${survey.category === "academic" ? "selected" : ""}>Akademik</option><option value="business" ${survey.category === "business" ? "selected" : ""}>Bisnis</option><option value="organization" ${survey.category === "organization" ? "selected" : ""}>Organisasi</option></select></div>
            <div class="field span-2"><label for="survey-title">Judul survei</label><input id="survey-title" type="text" data-survey-field="title" value="${escapeHTML(survey.title)}"></div>
            <div class="field span-2"><label for="survey-description">Deskripsi survei</label><textarea id="survey-description" data-survey-field="description">${escapeHTML(survey.description)}</textarea></div>
          </div>
        </section>

        <section class="settings-card full">
          <h3>Tampilan dan identitas visual</h3>
          <div class="form-grid">
            <div class="field span-2"><label>Banner survei</label><div class="image-setting"><label class="file-label">Unggah gambar untuk draft ini<input type="file" accept="image/*" data-image-field="bannerImage"></label><button class="btn secondary small" type="button" data-action="clear-image" data-field="bannerImage">Hapus banner terpilih</button></div><small>Pilih banner master aktif atau gunakan gambar khusus yang hanya tersimpan pada draft ini.</small><div id="bannerGalleryRoot"></div></div>
            <div class="field"><label>Logo penyelenggara</label><div class="image-setting">${imageThumb(assets.organizerLogo,"Logo belum dipilih",true)}<label class="file-label">Pilih logo<input type="file" accept="image/*" data-image-field="organizerLogo"></label><button class="btn secondary small" type="button" data-action="clear-image" data-field="organizerLogo">Hapus logo</button></div></div>
          </div>
        </section>

        <section class="settings-card full">
          <h3>Identitas penyelenggara</h3>
          <p class="help">Nama awal hanya contoh. Ganti sesuai survei Anda sebelum diterbitkan.</p>
          <div class="form-grid">
            <div class="field"><label for="organizer-name">Nama penyelenggara</label><input id="organizer-name" type="text" data-survey-field="organizerName" value="${escapeHTML(organizer.name)}"></div>
            <div class="field"><label for="organizer-category">Kategori / keterangan</label><input id="organizer-category" type="text" data-survey-field="organizerCategory" value="${escapeHTML(organizer.category)}"></div>
            <div class="field"><label for="responsible-name">Nama penanggung jawab</label><input id="responsible-name" type="text" data-survey-field="responsibleName" value="${escapeHTML(organizer.responsible.name)}"></div>
            <div class="field"><label for="responsible-role">Jabatan / peran</label><input id="responsible-role" type="text" data-survey-field="responsibleRole" value="${escapeHTML(organizer.responsible.role)}"></div>
            <div class="field"><label for="contact-whatsapp">WhatsApp</label><input id="contact-whatsapp" type="tel" data-survey-field="whatsapp" value="${escapeHTML(organizer.contacts.whatsapp)}"></div>
            <div class="field"><label for="contact-email">Email</label><input id="contact-email" type="email" data-survey-field="email" value="${escapeHTML(organizer.contacts.email)}"></div>
            <div class="field span-2"><label for="contact-location">Lokasi / pencarian Maps</label><input id="contact-location" type="text" data-survey-field="location" value="${escapeHTML(organizer.contacts.location)}"></div>
          </div>
        </section>

        <section class="settings-card full">
          <h3>Pengaturan responden</h3>
          <div class="field"><label for="survey-info">Informasi survei</label><textarea id="survey-info" data-survey-field="surveyInfo">${escapeHTML(survey.surveyInfo)}</textarea></div>
          <div class="field"><label for="survey-criteria">Kriteria responden <span class="help">(satu kriteria per baris)</span></label><textarea id="survey-criteria" data-survey-field="criteria">${escapeHTML(survey.criteria.join("\n"))}</textarea></div>
          <div class="field"><label for="survey-consent">Pernyataan persetujuan</label><textarea id="survey-consent" data-survey-field="consent">${escapeHTML(survey.consent)}</textarea></div>
        </section>

        <section class="settings-card full">
          <h3>Halaman pembuka</h3>
          <label class="toggle-line"><input type="checkbox" data-survey-field="openingEnabled" ${config.respondentExperience.opening.enabled ? "checked" : ""}><span>Tampilkan halaman pembuka sebelum pertanyaan</span></label>
          <p class="help">Jika dinonaktifkan, responden langsung melihat pertanyaan dan pernyataan persetujuan tetap ditampilkan.</p>
          <div class="field"><label for="opening-purpose">Tujuan survei</label><textarea id="opening-purpose" data-survey-field="openingPurpose">${escapeHTML(config.respondentExperience.opening.purpose)}</textarea></div>
          <div class="form-grid">
            <div class="field"><label for="opening-estimated-minutes">Estimasi waktu (menit)</label><input id="opening-estimated-minutes" type="number" min="1" max="999" step="1" data-survey-field="openingEstimatedMinutes" value="${escapeHTML(config.respondentExperience.opening.estimatedMinutes)}"></div>
            <div class="field span-2"><label for="opening-privacy">Privasi / penggunaan data</label><textarea id="opening-privacy" data-survey-field="openingPrivacy">${escapeHTML(config.respondentExperience.opening.privacy)}</textarea></div>
          </div>
        </section>

        <section class="settings-card full">
          <h3>Halaman setelah pengiriman</h3>
          <label class="toggle-line"><input type="checkbox" data-survey-field="thankYouEnabled" ${config.respondentExperience.thankYou.enabled ? "checked" : ""}><span>Tampilkan pesan terima kasih khusus</span></label>
          <p class="help">Konfirmasi bahwa jawaban berhasil diterima akan tetap tampil untuk mencegah responden mengirim ulang.</p>
          <div class="field"><label for="thank-you-title">Judul ucapan terima kasih</label><input id="thank-you-title" type="text" data-survey-field="thankYouTitle" value="${escapeHTML(config.respondentExperience.thankYou.title)}"></div>
          <div class="field"><label for="thank-you-message">Pesan penutup</label><textarea id="thank-you-message" data-survey-field="thankYouMessage">${escapeHTML(config.respondentExperience.thankYou.message)}</textarea></div>
          <div class="form-grid">
            <div class="field"><label for="thank-you-website-url">Website penyelenggara (opsional)</label><input id="thank-you-website-url" type="url" data-survey-field="thankYouWebsiteUrl" value="${escapeHTML(config.respondentExperience.thankYou.websiteUrl)}"></div>
            <div class="field"><label for="thank-you-website-label">Label tombol website</label><input id="thank-you-website-label" type="text" data-survey-field="thankYouWebsiteButtonLabel" value="${escapeHTML(config.respondentExperience.thankYou.websiteButtonLabel)}"></div>
          </div>
        </section>

        <section class="settings-card full">
          <h3>Tindak lanjut WhatsApp</h3>
          <p class="help">Nonaktif secara default. Nomor hanya diminta setelah responden mencentang persetujuan terpisah. Fitur ini tidak mengirim pesan otomatis. Publikasi online akan diblokir sampai RPC aktif memvalidasi persetujuan dan nomor di server.</p>
          <label class="toggle-line"><input type="checkbox" data-survey-field="whatsappFollowUpEnabled" ${config.respondentExperience.whatsappFollowUp.enabled ? "checked" : ""}><span>Minta persetujuan tindak lanjut WhatsApp</span></label>
          <div class="field"><label for="whatsapp-follow-up-purpose">Tujuan pengumpulan nomor</label><textarea id="whatsapp-follow-up-purpose" data-survey-field="whatsappFollowUpPurpose">${escapeHTML(config.respondentExperience.whatsappFollowUp.purpose)}</textarea></div>
          <div class="field"><label for="whatsapp-follow-up-consent">Teks persetujuan WhatsApp</label><textarea id="whatsapp-follow-up-consent" data-survey-field="whatsappFollowUpConsentText">${escapeHTML(config.respondentExperience.whatsappFollowUp.consentText)}</textarea></div>
          <div class="field"><label for="whatsapp-follow-up-message">Pesan WhatsApp yang direncanakan</label><textarea id="whatsapp-follow-up-message" data-survey-field="whatsappFollowUpMessage">${escapeHTML(config.respondentExperience.whatsappFollowUp.message)}</textarea></div>
          <label class="toggle-line"><input type="checkbox" data-survey-field="whatsappFollowUpPhoneRequired" ${config.respondentExperience.whatsappFollowUp.phoneRequired ? "checked" : ""}><span>Nomor wajib jika responden menyetujui</span></label>
        </section>

        <section class="settings-card full">
          <h3>Pengaturan pengumpulan jawaban</h3>
          <p class="help">Jawaban tersimpan dan jumlahnya hanya ditampilkan setelah survei tersimpan online. Pengaturan anonimitas dan batas respons mengikuti layanan online; belum dapat diubah dari sini.</p>
        </section>

        <details class="settings-card full settings-advanced">
          <summary>Pengaturan lanjutan: pratinjau tautan</summary>
          <p class="help">Metadata ini disimpan dalam konfigurasi, tetapi belum diterapkan pada tautan publik.</p>
          <div class="field"><label for="og-title">Judul pratinjau tautan</label><input id="og-title" type="text" data-survey-field="openGraphTitle" value="${escapeHTML(openGraph.title)}"></div>
          <div class="field"><label for="og-description">Deskripsi pratinjau tautan</label><textarea id="og-description" data-survey-field="openGraphDescription">${escapeHTML(openGraph.description)}</textarea></div>
          <div class="field"><label for="og-image">URL gambar pratinjau (opsional)</label><input id="og-image" type="url" data-survey-field="openGraphImage" value="${escapeHTML(openGraph.image)}"></div>
        </details>
      `;
      const localBanner = assets.bannerImage ? [{
        id: `draft-banner:${config.surveyId}`,
        name: "Banner unggahan saat ini",
        category: ["academic", "business", "organization"].includes(survey.category) ? survey.category : "universal",
        description: "Banner yang saat ini tersimpan pada draft survei.",
        assetUrl: assets.bannerImage,
        source: "draft"
      }] : [];
      const currentBanner = assets.bannerId && assets.bannerImageUrl ? [{
        id: assets.bannerId,
        name: "Banner yang tersimpan pada survei",
        category: ["academic", "business", "organization"].includes(survey.category) ? survey.category : "universal",
        description: "Aset yang sudah dipakai oleh konfigurasi survei ini.",
        assetUrl: assets.bannerImageUrl,
        source: "current"
      }] : [];
      const selectedBannerId = assets.bannerId || (localBanner.length ? localBanner[0].id : "");
      bannerGalleryHandle = mountBannerGallery($("bannerGalleryRoot"), {
        userBanners: [...localBanner, ...currentBanner],
        selectedBannerId,
        onSelect: banner => {
          if (banner.source === "draft") {
            if (model().assets.bannerId || model().assets.bannerImage !== banner.assetUrl) {
              model().assets.bannerId = "";
              model().assets.bannerImageUrl = "";
              model().assets.bannerImage = banner.assetUrl;
              scheduleSave();
            }
            showToast("Banner lokal dipilih untuk survei ini.");
            return;
          }
          if (model().assets.bannerId === banner.id && model().assets.bannerImageUrl === banner.assetUrl) return;
          model().assets.bannerId = banner.id;
          model().assets.bannerImageUrl = banner.assetUrl;
          model().assets.bannerImage = "";
          scheduleSave();
          showToast("Banner galeri dipilih untuk survei ini.");
        }
      });
      const currentGallery = bannerGalleryHandle;
      const gallerySurveyId = config.surveyId;
      void OnlineApi.listPublishedSurveyBanners()
        .then(rows => {
          if (bannerGalleryHandle !== currentGallery || model().surveyId !== gallerySurveyId) return;
          const onlineBanners = rows.map(row => ({
            ...row,
            assetUrl: row.image_url,
            source: row.source
          }));
          const onlineIds = new Set(onlineBanners.map(item => item.id));
          const currentFallback = currentBanner.filter(item => !onlineIds.has(item.id));
          const mergedBanners = [...onlineBanners, ...localBanner, ...currentFallback];
          const currentBanners = mergedBanners.filter(item => item.source !== "builtin");
          bannerGalleryHandle.setItems({
            banners: mergedBanners.filter(item => item.source === "builtin"),
            userBanners: currentBanners,
            selectedBannerId: assets.bannerId || (localBanner.length ? localBanner[0].id : "")
          });
        })
        .catch(error => {
          if (bannerGalleryHandle === currentGallery && model().surveyId === gallerySurveyId) {
            showToast(`Galeri banner online tidak dapat dimuat: ${error.message}`, true);
          }
        });
      renderVersionHistory();
    }

    function renderVersionHistory() {
      const history = $("versionHistory");
      const record = activeSurveyRecord();
      const versions = record.publishedVersions.slice().reverse();
      const exportState = publishedSnapshotForExport(record);
      const latestVersion = exportState.version;
      const exportNotice = latestVersion
        ? `Ekspor akan menggunakan versi terbit ${latestVersion.versionNumber} · ${latestVersion.publishedAt ? new Date(latestVersion.publishedAt).toLocaleString("id-ID") : "Tanggal tidak tersedia"}.`
        : exportState.message;
      const versionList = versions.length
        ? `<div class="version-list">${versions.map(version => {
        const date = version.publishedAt ? new Date(version.publishedAt).toLocaleString("id-ID") : "Tanggal tidak tersedia";
        return `<div class="version-item"><div><strong>Versi ${version.versionNumber} · ${escapeHTML(version.config.survey.title)}</strong><small>${escapeHTML(date)} · ${version.config.questions.length} pertanyaan</small></div><span class="status-pill published">Terbit</span></div>`;
        }).join("")}</div><p class="help" style="margin:10px 0 0">Setiap versi menyimpan salinan konfigurasi tersendiri. Prototipe ini tidak mengelola atau mencampur jawaban responden.</p>`
        : '<p class="version-empty">Belum ada riwayat terbit lokal. Riwayat online tetap tersimpan di server.</p>';
      const publicLink = model().slug
        ? (() => {
          const url = `${location.origin}/s/${encodeURIComponent(model().slug)}`;
          return `<div class="online-published-link"><strong>URL publik</strong><a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(url)}</a><button id="copyPublicLinkBtn" class="btn secondary small" type="button">Salin tautan</button><a class="btn secondary small" href="https://wa.me/?text=${encodeURIComponent(`${model().survey.title} ${url}`)}" target="_blank" rel="noopener noreferrer">Bagikan WhatsApp</a></div>`;
        })()
        : "";
      history.innerHTML = `${publicLink}<div class="publication-export"><button id="exportHtmlBtn" class="btn secondary small" type="button" ${latestVersion ? "" : "disabled"}>Ekspor HTML</button><p class="help">${escapeHTML(exportNotice)}</p></div>${versionList}`;
    }

    function renderSurveySelector() {
      const select = $("surveySelect");
      root.querySelector(".workspace-title").hidden = appState.surveys.length < 2;
      select.innerHTML = appState.surveys.map(item => {
        const title = item.draft.survey.title || "Survei tanpa judul";
        return `<option value="${escapeHTML(item.surveyId)}" ${item.surveyId === appState.activeSurveyId ? "selected" : ""}>${escapeHTML(title)}</option>`;
      }).join("");
    }

    function renderAdmin() {
      refreshHeader();
      renderQuestionList();
      renderQuestionEditor();
      renderSurveySettings();
    }

    function switchSurvey(surveyId) {
      if (!appState.surveys.some(item => item.surveyId === surveyId)) return;
      window.clearTimeout(saveTimer);
      saveTimer = 0;
      appState.activeSurveyId = surveyId;
      selectedQuestionId = "";
      renderAdmin();
      renderTabs("questions");
      persistState(false);
    }

    function createNewSurvey() {
      const config = createEmptySurveyConfig();
      while (appState.surveys.some(item => item.surveyId === config.surveyId)) config.surveyId = makeId();
      const record = {surveyId:config.surveyId,draft:config,publishedVersions:[]};
      appState.surveys.push(record);
      appState.activeSurveyId = config.surveyId;
      selectedQuestionId = "";
      renderAdmin();
      renderTabs("questions");
      persistState(false);
      showToast("Survei baru dibuat dengan ID permanen yang unik.");
    }

    function createProjectFromMaster(source) {
      if (!isRecord(source)) throw new Error("Data Master harus berupa objek.");
      const imported = clone(source);
      if (Number(imported.schemaVersion) === 1) {
        imported.survey = isRecord(imported.survey) ? imported.survey : {};
        ["organizerName", "organizerCategory", "responsibleName", "responsibleRole", "whatsapp", "email", "location"]
          .forEach(key => {
            if (imported.survey[key] === undefined && imported[key] !== undefined) {
              imported.survey[key] = imported[key];
            }
          });
      }
      if (Array.isArray(imported.questions)) {
        imported.questions = imported.questions.map(question => isRecord(question)
          ? {...question,description:question.description || question.part || ""}
          : question);
      }
      const draft = normalizeConfig(imported);
      const initialDraft = appState.surveys[0];
      const replaceInitialDraft = !hasStoredState &&
        appState.surveys.length === 1 &&
        initialDraft.draft.survey.title === "" &&
        initialDraft.draft.survey.description === "" &&
        initialDraft.draft.survey.surveyInfo === "" &&
        initialDraft.draft.survey.criteria.length === 0 &&
        initialDraft.draft.survey.consent === "" &&
        initialDraft.draft.organizer.name === "Penyelenggara survei" &&
        initialDraft.draft.organizer.category === "" &&
        initialDraft.draft.organizer.responsible.name === "Penanggung jawab" &&
        initialDraft.draft.organizer.responsible.role === "Penanggung jawab survei" &&
        initialDraft.draft.organizer.contacts.whatsapp === "" &&
        initialDraft.draft.organizer.contacts.email === "" &&
        initialDraft.draft.organizer.contacts.location === "" &&
        !initialDraft.draft.assets.bannerImage &&
        !initialDraft.draft.assets.organizerLogo &&
        !initialDraft.draft.slug &&
        initialDraft.draft.questions.length === 0 &&
        !initialDraft.draft.publication.latestPublishedVersionId &&
        !initialDraft.draft.openGraph.title &&
        !initialDraft.draft.openGraph.description &&
        !initialDraft.draft.openGraph.image &&
        initialDraft.publishedVersions.length === 0;
      if (replaceInitialDraft) appState.surveys = [];
      const usedSurveyIds = new Set(appState.surveys.map(record => record.surveyId));
      const usedQuestionIds = new Set();
      appState.surveys.forEach(record => {
        record.draft.questions.forEach(question => usedQuestionIds.add(question.questionId));
        record.publishedVersions.forEach(version => {
          version.config.questions.forEach(question => usedQuestionIds.add(question.questionId));
        });
      });
      const nextUniqueId = usedIds => {
        let id = makeId();
        while (usedIds.has(id)) id = makeId();
        usedIds.add(id);
        return id;
      };

      draft.surveyId = nextUniqueId(usedSurveyIds);
      draft.slug = "";
      draft.publication = {latestPublishedVersionId:"",latestPublishedAt:""};
      draft.questions.forEach(question => {
        question.questionId = nextUniqueId(usedQuestionIds);
      });

      if (saveTimer) {
        window.clearTimeout(saveTimer);
        saveTimer = 0;
        persistState(false);
      }
      const record = {surveyId:draft.surveyId,draft,publishedVersions:[]};
      appState.surveys.push(record);
      appState.activeSurveyId = record.surveyId;
      selectedQuestionId = "";
      renderAdmin();
      renderTabs("questions");
      if (persistState(false)) showToast("Master berhasil digunakan. Salinan tersimpan sebagai draft dan siap diedit.");
      return record.surveyId;
    }

    async function openOnlineSurvey(project) {
      if (!isRecord(project) || typeof project.id !== "string" ||
          project.draftConfig?.surveyId !== project.id ||
          !Array.isArray(project.versions)) {
        throw new Error("Data proyek online tidak valid.");
      }

      const user = await OnlineApi.getUser();
      if (!user) throw new Error("Masuk untuk mengedit survei online.");
      const organizations = await OnlineApi.listOrganizations();
      const organization = organizations.find(item => item.id === project.organizationId);
      if (!organization) throw new Error("Organisasi proyek tidak tersedia untuk akun ini.");

      const remoteDraft = normalizeConfig(project.draftConfig);
      remoteDraft.slug = project.slug || remoteDraft.slug || "";
      remoteDraft.publication = {
        latestPublishedVersionId:project.latestPublishedVersionId || "",
        latestPublishedAt:String(project.publishedAt || "")
      };
      const remoteVersions = project.versions.map(version => {
        const config = clone(version.snapshot);
        config.surveyId = project.id;
        config.slug = project.slug || config.slug || "";
        config.publication = {
          latestPublishedVersionId:version.id,
          latestPublishedAt:String(version.publishedAt || "")
        };
        return normalizeVersion({
          versionId:version.id,
          versionNumber:version.versionNumber,
          publishedAt:version.publishedAt,
          config
        },0,project.id);
      });

      if (saveTimer) {
        window.clearTimeout(saveTimer);
        saveTimer = 0;
        persistState(false);
      }

      let record = appState.surveys.find(item => item.surveyId === project.id);
      let localDraftDiffers = false;
      if (record) {
        const withoutPublicationMetadata = config => {
          const content = clone(config);
          delete content.slug;
          delete content.publication;
          const sortKeys = value => {
            if (Array.isArray(value)) return value.map(sortKeys);
            if (!isRecord(value)) return value;
            return Object.fromEntries(
              Object.keys(value).sort().map(key => [key, sortKeys(value[key])])
            );
          };
          return JSON.stringify(sortKeys(content));
        };
        localDraftDiffers = withoutPublicationMetadata(record.draft) !==
          withoutPublicationMetadata(remoteDraft);
        record.draft.slug = remoteDraft.slug;
        record.draft.publication = remoteDraft.publication;
        record.publishedVersions = remoteVersions;
      } else {
        record = {
          surveyId:project.id,
          draft:remoteDraft,
          publishedVersions:remoteVersions
        };
        appState.surveys.push(record);
      }

      onlineUser = user;
      onlineOrganizations = organizations;
      activeOrganizationId = project.organizationId;
      appState.activeSurveyId = project.id;
      selectedQuestionId = "";
      renderOnlineAccount();
      renderAdmin();
      renderTabs("questions");
      persistState(false);
      if (localDraftDiffers) {
        showToast("Draft lokal berbeda dari draft online. Perubahan lokal dipertahankan; gunakan Simpan Draft Online setelah meninjau.", true);
      } else {
        showToast("Proyek online siap diedit. Simpan Draft Online untuk menyimpan perubahan ke organisasi.");
      }
    }

    function defaultForType(type) {
      const question = createQuestion({type,title:"Pertanyaan baru"});
      return question;
    }

    function addQuestion() {
      const question = defaultForType("radio");
      question.title = "Pertanyaan baru";
      model().questions.push(question);
      selectedQuestionId = question.questionId;
      renderAdmin();
      scheduleSave();
    }

    function moveQuestion(id, direction) {
      const questions = model().questions;
      const index = questions.findIndex(question => question.questionId === id);
      const next = index + direction;
      if (index < 0 || next < 0 || next >= questions.length) return;
      [questions[index],questions[next]] = [questions[next],questions[index]];
      selectedQuestionId = id;
      renderAdmin();
      scheduleSave();
    }

    function duplicateQuestion(id) {
      const questions = model().questions;
      const index = questions.findIndex(question => question.questionId === id);
      if (index < 0) return;
      const copy = clone(questions[index]);
      copy.questionId = makeId();
      copy.title = (copy.title || "Pertanyaan") + " (salinan)";
      questions.splice(index + 1,0,copy);
      selectedQuestionId = copy.questionId;
      renderAdmin();
      scheduleSave();
      showToast("Pertanyaan berhasil diduplikasi.");
    }

    function deleteQuestion(id) {
      const questions = model().questions;
      if (questions.length <= 1) {
        showToast("Survei perlu memiliki minimal satu pertanyaan.",true);
        return;
      }
      const index = questions.findIndex(question => question.questionId === id);
      if (index < 0) return;
      questions.splice(index,1);
      if (selectedQuestionId === id) selectedQuestionId = questions[Math.min(index,questions.length - 1)].questionId;
      renderAdmin();
      scheduleSave();
      showToast("Pertanyaan dihapus dari draft.");
    }

    function reorderQuestion(sourceId,targetId) {
      if (!sourceId || !targetId || sourceId === targetId) return;
      const questions = model().questions;
      const sourceIndex = questions.findIndex(question => question.questionId === sourceId);
      const targetIndex = questions.findIndex(question => question.questionId === targetId);
      if (sourceIndex < 0 || targetIndex < 0) return;
      const [moved] = questions.splice(sourceIndex,1);
      questions.splice(targetIndex,0,moved);
      selectedQuestionId = moved.questionId;
      renderAdmin();
      scheduleSave();
    }

    function updateQuestionField(target) {
      const question = selectedQuestion();
      if (!question) return;
      const field = target.dataset.qField;
      if (field === "type") {
        if (!TYPE_NAMES[target.value]) return;
        question.type = target.value;
        renderAdmin();
        scheduleSave();
        return;
      }
      if (field === "required") question.required = target.checked;
      else if (field === "title" || field === "description") question[field] = target.value;
      const card = Array.from($("questionList").querySelectorAll(".question-row"))
        .find(item => item.dataset.questionId === question.questionId);
      if (card && field === "title") {
        const index = model().questions.indexOf(question);
        card.querySelector(".question-row-select strong").textContent =
          `${index + 1}. ${question.title || "Pertanyaan tanpa judul"}`;
      }
      if (card && field === "required") {
        card.querySelector(".question-row-select small").textContent =
          `${TYPE_NAMES[question.type] || question.type} · ${question.required ? "Wajib dijawab" : "Opsional"}`;
      }
      scheduleSave();
    }

    function updateArraySetting(target) {
      const question = selectedQuestion();
      if (!question) return;
      const config = question.typeSettings[target.dataset.arrayType];
      const array = config && config[target.dataset.arrayKey];
      const index = Number(target.dataset.arrayIndex);
      if (!Array.isArray(array) || !Number.isInteger(index) || index < 0 || index >= array.length) return;
      array[index] = target.value;
      scheduleSave();
    }

    function updateScalarSetting(target) {
      const question = selectedQuestion();
      if (!question) return;
      const config = question.typeSettings[target.dataset.settingType];
      const key = target.dataset.settingKey;
      if (!config || !Object.prototype.hasOwnProperty.call(config,key)) return;
      config[key] = target.type === "checkbox" ? target.checked : target.value;
      scheduleSave();
    }

    function updateSurveySetting(target) {
      const field = target.dataset.surveyField;
      const path = SURVEY_FIELD_PATHS[field];
      if (!path) return;
      let owner = model();
      path.slice(0,-1).forEach(key => { owner = owner[key]; });
      owner[path[path.length - 1]] = field === "criteria"
        ? target.value.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
        : target.type === "checkbox"
          ? target.checked
          : target.value;
      refreshHeader();
      scheduleSave();
    }

    function addArrayItem(type,key) {
      const question = selectedQuestion();
      if (!question) return;
      const config = question.typeSettings[type];
      if (!config || !Array.isArray(config[key])) return;
      config[key].push(key === "cols" ? "Label baru" : key === "rows" ? "Aspek baru" : "Pilihan baru");
      renderQuestionEditor();
      scheduleSave();
    }

    function removeArrayItem(type,key,index) {
      const question = selectedQuestion();
      if (!question) return;
      const config = question.typeSettings[type];
      const values = config && config[key];
      if (!Array.isArray(values) || values.length <= 1) {
        showToast("Sisakan setidaknya satu item.",true);
        return;
      }
      values.splice(index,1);
      renderQuestionEditor();
      scheduleSave();
    }

    async function imageToDataUrl(file, maxWidth, maxHeight) {
      if (!file || !file.type.startsWith("image/")) throw new Error("Pilih file gambar yang valid.");
      if (file.size > 8 * 1024 * 1024) throw new Error("Ukuran file maksimal 8 MB sebelum diperkecil.");
      const source = await new Promise((resolve,reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("File gambar gagal dibaca."));
        reader.readAsDataURL(file);
      });
      const image = await new Promise((resolve,reject) => {
        const element = new Image();
        element.onload = () => resolve(element);
        element.onerror = () => reject(new Error("Gambar tidak dapat dibuka."));
        element.src = source;
      });
      const ratio = Math.min(1,maxWidth / image.width,maxHeight / image.height);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1,Math.round(image.width * ratio));
      canvas.height = Math.max(1,Math.round(image.height * ratio));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Browser tidak dapat memproses gambar.");
      context.drawImage(image,0,0,canvas.width,canvas.height);
      const outputType = file.type === "image/png" ? "image/png" : "image/jpeg";
      const result = canvas.toDataURL(outputType,0.84);
      if (result.length > 1800000) throw new Error("Gambar masih terlalu besar untuk penyimpanan lokal. Pilih gambar yang lebih kecil.");
      return result;
    }

    async function handleImageUpload(input) {
      const field = input.dataset.imageField;
      const file = input.files && input.files[0];
      if (!field || !file) return;
      try {
        const isBanner = field === "bannerImage";
        model().assets[field] = await imageToDataUrl(file,isBanner ? 1600 : 500,isBanner ? 600 : 500);
        if (isBanner) {
          model().assets.bannerId = "";
          model().assets.bannerImageUrl = "";
        }
        renderSurveySettings();
        scheduleSave();
        showToast(isBanner ? "Banner ditambahkan ke draft lokal." : "Logo ditambahkan ke draft lokal.");
      } catch (error) {
        showToast(error.message,true);
      } finally {
        input.value = "";
      }
    }

    function setTab(tab) {
      renderTabs(tab);
      if (tab === "settings") renderSurveySettings();
      if (tab === "questions") {
        renderQuestionList();
        renderQuestionEditor();
      }
      if (tab === "answers") void loadAnswers();
    }

    function exportConfig() {
      const payload = {
        format:"survei-app-config",
        schemaVersion:SCHEMA_VERSION,
        exportedAt:new Date().toISOString(),
        draft:clone(model()),
        publishedVersions:clone(activeSurveyRecord().publishedVersions)
      };
      const blob = new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = model().surveyId + "-draft.json";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url),1000);
      showToast("Konfigurasi draft diekspor sebagai JSON.");
    }

    function publishedSnapshotForExport(record) {
      const versions = record.publishedVersions;
      if (!Array.isArray(versions) || !versions.length) {
        return {version:null,message:"Belum ada versi terbit. Terbitkan survei sebelum mengekspor HTML."};
      }
      const version = versions[versions.length - 1];
      if (!version || typeof version.versionId !== "string" || !version.versionId.trim() ||
          !Number.isInteger(version.versionNumber) || version.versionNumber < 1 ||
          !isRecord(version.config) || version.config.surveyId !== record.surveyId ||
          !isRecord(version.config.publication) ||
          version.config.publication.latestPublishedVersionId !== version.versionId) {
        return {version:null,message:"Published snapshot terbaru tidak valid dan tidak dapat diekspor."};
      }
      if (!window.SurveiRenderer || typeof window.SurveiRenderer.validate !== "function" ||
          typeof window.SurveiRenderer.getRuntimeSource !== "function") {
        return {version:null,message:"Runtime renderer tidak tersedia. Muat ulang Builder sebelum mengekspor."};
      }
      try {
        window.SurveiRenderer.validate(version.config);
      } catch (error) {
        return {version:null,message:"Published snapshot tidak valid: " + error.message};
      }
      return {version,message:""};
    }

    function safeConfigJson(config) {
      const escapes = {
        "<":"\\u003c",
        ">":"\\u003e",
        "&":"\\u0026",
        "\u2028":"\\u2028",
        "\u2029":"\\u2029"
      };
      return JSON.stringify(config).replace(/[<>&\u2028\u2029]/g,char => escapes[char]);
    }

    function standaloneHtmlFor(config) {
      const runtimeSource = window.SurveiRenderer.getRuntimeSource().replace(/<\/script/gi,"<\\/script");
      const serializedConfig = safeConfigJson(config);
      const styles = `
        :root{
          --navy:var(--color-primary,#176B55);--navy-dark:var(--color-primary-hover,#125944);--cyan:var(--color-primary,#176B55);--cyan-soft:var(--color-mint,#E7F5EF);
          --page:#f3f6fa;--surface:#fff;--text:#243447;--muted:#687789;--line:#e1e7ee;
          --green:#16804a;--red:#b42318;--shadow:0 3px 14px rgba(22,42,66,.055);
          --radius:12px;--font:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Arial,sans-serif
        }
        *{box-sizing:border-box}
        html{-webkit-text-size-adjust:100%}
        body{margin:0;background:var(--page);color:var(--text);font:400 16px/1.55 var(--font)}
        img{max-width:100%}
        .export-header{min-height:60px;padding:8px 14px;display:flex;align-items:center;gap:10px;background:#fff;border-bottom:1px solid var(--line)}
        .export-mark{width:38px;height:38px;flex:0 0 38px;display:grid;place-items:center;border-radius:10px;background:var(--navy);color:#fff;font-size:15px;font-weight:800}
        .export-header strong{display:block;color:var(--navy);font-size:14px;line-height:1.2}
        .export-header small{display:block;color:var(--muted);font-size:11px}
        .export-container{width:calc(100% - 20px);max-width:820px;min-width:0;margin:12px auto 24px}
        .export-banner{height:auto;aspect-ratio:2.6/1;min-height:125px;max-height:280px;overflow:hidden;border-radius:var(--radius);background:linear-gradient(130deg,var(--navy-dark),var(--cyan) 70%);box-shadow:var(--shadow)}
        .export-banner img{display:block;width:100%;height:100%;object-fit:cover}
        .export-banner-placeholder{height:100%;display:grid;place-items:center;padding:12px;color:#fff;text-align:center;font-size:14px}
        .export-organizer{display:flex;align-items:center;gap:10px;margin-top:10px;padding:10px 12px;border:1px solid var(--line);border-radius:var(--radius);background:var(--surface)}
        .export-logo{width:44px;height:44px;flex:0 0 44px;display:grid;place-items:center;overflow:hidden;border:1px solid var(--line);border-radius:9px;background:var(--cyan-soft);color:var(--navy);font-size:12px;font-weight:800}
        .export-logo img{width:100%;height:100%;object-fit:contain}
        .export-organizer strong{display:block;color:var(--navy);font-size:14px}
        .export-organizer small{display:block;color:var(--muted);font-size:12px}
        .export-details{margin-top:10px;padding:12px;border:1px solid var(--line);border-radius:var(--radius);background:var(--surface);box-shadow:var(--shadow)}
        .export-details h2{margin:0 0 7px;color:var(--navy);font-size:15px}
        .export-details p{margin:4px 0;color:var(--text);font-size:13px;overflow-wrap:anywhere}
        .export-footer{max-width:820px;margin:0 auto 24px;padding:0 10px;color:var(--muted);font-size:12px;text-align:center}
        .export-load-error{margin:12px auto;padding:12px;border:1px solid #edc2be;border-radius:9px;background:#fff6f5;color:var(--red);font-size:14px}
        #surveyRenderer,#surveyRenderer .srr-survey{min-width:0}
        #surveyRenderer .srr-survey{--srr-ink:var(--text);--srr-muted:var(--muted);--srr-border:var(--line);--srr-brand:var(--navy);--srr-soft:var(--cyan-soft);font-family:var(--font)}
        @media(min-width:680px){
          .export-header{padding-right:20px;padding-left:20px}
          .export-container{width:calc(100% - 32px);margin-top:18px}
        }
      `;
      return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Survei responden</title>
  <style>${styles}</style>
  <script>${runtimeSource}</scr${"ipt"}>
</head>
<body>
  <header class="export-header">
    <div class="export-mark" aria-label="Logo Survei App">SA</div>
    <div><strong>Survei App</strong><small>Formulir responden</small></div>
  </header>
  <main class="export-container">
    <div id="survey-branding"></div>
    <div id="survey-renderer"></div>
    <div id="load-error" class="export-load-error" role="alert" hidden></div>
  </main>
  <footer class="export-footer">Simulasi lokal. Jawaban tidak dikirim atau disimpan.</footer>
  <script id="survey-config" type="application/json">${serializedConfig}</scr${"ipt"}>
  <script>
    (function () {
      "use strict";
      const errorNode = document.getElementById("load-error");
      function addText(parent,tag,className,value) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        node.textContent = value == null ? "" : String(value);
        parent.appendChild(node);
        return node;
      }
      function addMeta(property,content) {
        if (!content) return;
        const meta = document.createElement("meta");
        meta.setAttribute("property",property);
        meta.setAttribute("content",content);
        document.head.appendChild(meta);
      }
      try {
        if (!globalThis.SurveiRenderer || typeof globalThis.SurveiRenderer.mount !== "function" ||
            typeof globalThis.SurveiRenderer.validate !== "function") {
          throw new Error("Runtime renderer tidak berhasil dimuat.");
        }
        const configNode = document.getElementById("survey-config");
        const config = JSON.parse(configNode.textContent);
        globalThis.SurveiRenderer.validate(config);
        document.title = config.openGraph.title || config.survey.title || "Survei responden";
        addMeta("og:title",config.openGraph.title || config.survey.title);
        addMeta("og:description",config.openGraph.description || config.survey.description);
        const bannerUrl = config.assets.bannerImageUrl || config.assets.bannerImage;
        addMeta("og:image",config.openGraph.image || bannerUrl);

        const branding = document.getElementById("survey-branding");
        const banner = document.createElement("div");
        banner.className = "export-banner";
        if (bannerUrl) {
          const image = document.createElement("img");
          image.src = bannerUrl;
          image.alt = "Banner survei";
          banner.appendChild(image);
        } else {
          addText(banner,"div","export-banner-placeholder","Informasi survei");
        }
        branding.appendChild(banner);

        const organizer = document.createElement("section");
        organizer.className = "export-organizer";
        const logo = document.createElement("div");
        logo.className = "export-logo";
        if (config.assets.organizerLogo) {
          const image = document.createElement("img");
          image.src = config.assets.organizerLogo;
          image.alt = "Logo " + config.organizer.name;
          logo.appendChild(image);
        } else {
          logo.textContent = config.organizer.name.split(/\\s+/).map(word => word[0] || "").join("").slice(0,3).toUpperCase();
        }
        organizer.appendChild(logo);
        const organizerCopy = document.createElement("div");
        addText(organizerCopy,"strong","",config.organizer.name);
        addText(organizerCopy,"small","",config.organizer.category);
        organizer.appendChild(organizerCopy);
        branding.appendChild(organizer);

        const details = document.createElement("section");
        details.className = "export-details";
        addText(details,"h2","", "Informasi penyelenggara");
        addText(details,"p","", "Penanggung jawab: " + config.organizer.responsible.name + " · " + config.organizer.responsible.role);
        addText(details,"p","", "WhatsApp: " + (config.organizer.contacts.whatsapp || "Belum diatur"));
        addText(details,"p","", "Email: " + (config.organizer.contacts.email || "Belum diatur"));
        addText(details,"p","", "Lokasi: " + (config.organizer.contacts.location || "Belum diatur"));
        branding.appendChild(details);

        const handle = globalThis.SurveiRenderer.mount(document.getElementById("survey-renderer"),config);
        window.addEventListener("pagehide",function () { handle.destroy(); },{once:true});
      } catch (error) {
        errorNode.hidden = false;
        errorNode.textContent = "Survei gagal dimuat: " + (error && error.message ? error.message : String(error));
      }
    })();
  </scr${"ipt"}>
</body>
</html>`;
    }

    function exportPublishedHtml() {
      const exportState = publishedSnapshotForExport(activeSurveyRecord());
      if (!exportState.version) {
        showToast(exportState.message,true);
        return;
      }
      try {
        const snapshot = clone(exportState.version.config);
        window.SurveiRenderer.validate(snapshot);
        const html = standaloneHtmlFor(snapshot);
        const blob = new Blob([html],{type:"text/html;charset=utf-8"});
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = safeSurveyFilename(snapshot);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url),1000);
        showToast("HTML mandiri versi terbit " + exportState.version.versionNumber + " berhasil diekspor.");
      } catch (error) {
        showToast("Ekspor HTML gagal: " + error.message,true);
      }
    }

    function safeSurveyFilename(config) {
      const input = config.slug || config.survey.title || "survei";
      const stem = String(input).normalize("NFKD")
        .replace(/[\u0300-\u036f]/g,"")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g,"-")
        .replace(/^-+|-+$/g,"")
        .slice(0,80) || "survei";
      return stem + ".html";
    }

    async function importConfig(file) {
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (parsed.format && parsed.format !== "survei-app-config") {
          throw new Error("Format berkas konfigurasi tidak dikenali.");
        }
        const source = parsed.draft || parsed.config || parsed;
        const declaredVersion = Number(parsed.schemaVersion ?? source.schemaVersion);
        if (![1,SCHEMA_VERSION].includes(declaredVersion)) {
          throw new Error("Schema version tidak didukung: " + String(parsed.schemaVersion || source.schemaVersion || "(kosong)") + ".");
        }
        if (source.schemaVersion !== undefined && Number(source.schemaVersion) !== declaredVersion) {
          throw new Error("Schema version berkas dan konfigurasi tidak cocok.");
        }
        const imported = normalizeConfig({...source,schemaVersion:declaredVersion});
        let importedVersions = null;
        if (parsed.publishedVersions !== undefined) {
          if (!Array.isArray(parsed.publishedVersions)) throw new Error("publishedVersions harus berupa daftar.");
          importedVersions = parsed.publishedVersions.map((version,index) => normalizeVersion(version,index,imported.surveyId));
          const ids = new Set();
          const numbers = new Set();
          importedVersions.forEach(version => {
            if (!version.versionId) throw new Error("Setiap versi Published harus memiliki versionId.");
            if (ids.has(version.versionId)) throw new Error("versionId duplikat: " + version.versionId + ".");
            if (numbers.has(version.versionNumber)) throw new Error("versionNumber duplikat pada riwayat versi.");
            if (version.config.publication.latestPublishedVersionId !== version.versionId) {
              throw new Error("Metadata publikasi tidak cocok dengan versionId " + version.versionId + ".");
            }
            ids.add(version.versionId);
            numbers.add(version.versionNumber);
          });
        }
        const existing = appState.surveys.find(item => item.surveyId === imported.surveyId);
        if (existing && existing.surveyId !== appState.activeSurveyId) {
          throw new Error("surveyId sudah digunakan oleh survei lain di Builder ini.");
        }
        const otherSurveys = appState.surveys.filter(item => item.surveyId !== imported.surveyId);
        const otherQuestionIds = new Set();
        const otherVersionIds = new Set();
        otherSurveys.forEach(item => {
          item.draft.questions.forEach(question => otherQuestionIds.add(question.questionId));
          item.publishedVersions.forEach(version => {
            otherVersionIds.add(version.versionId);
            version.config.questions.forEach(question => otherQuestionIds.add(question.questionId));
          });
        });
        const importedConfigs = [imported,...(importedVersions || []).map(version => version.config)];
        importedConfigs.forEach(config => {
          config.questions.forEach(question => {
            if (otherQuestionIds.has(question.questionId)) {
              throw new Error("questionId sudah digunakan oleh survei lain: " + question.questionId + ".");
            }
          });
        });
        if ((importedVersions || []).some(version => otherVersionIds.has(version.versionId))) {
          throw new Error("versionId sudah digunakan oleh survei lain.");
        }
        const availableVersions = importedVersions || (existing ? existing.publishedVersions : []);
        if (imported.publication.latestPublishedVersionId &&
            !availableVersions.some(version => version.versionId === imported.publication.latestPublishedVersionId)) {
          throw new Error("Metadata draft merujuk ke versi Published yang tidak disertakan.");
        }
        if (!window.confirm("Impor akan mengganti draft saat ini. Versi Published yang tersimpan tetap dipertahankan. Lanjutkan?")) return;
        if (existing) {
          existing.draft = imported;
          if (importedVersions) existing.publishedVersions = importedVersions;
        } else {
          appState.surveys.push({
            surveyId:imported.surveyId,
            draft:imported,
            publishedVersions:importedVersions || []
          });
        }
        appState.activeSurveyId = imported.surveyId;
        selectedQuestionId = "";
        renderAdmin();
        renderTabs("settings");
        persistState(false);
        showToast("Konfigurasi berhasil diimpor ke draft lokal.");
      } catch (error) {
        showToast("Impor gagal: " + error.message,true);
      } finally {
        $("importFile").value = "";
      }
    }

    async function saveDraftOnline() {
      if (savingOnline) return;
      const organization = await requireOnlineOrganization();
      if (!organization) return;
      if (!model().survey.title.trim()) {
        showToast("Isi judul survei di Setelan sebelum menyimpan online.", true);
        setTab("settings");
        return;
      }
      if (!["academic","business","organization"].includes(model().survey.category)) {
        showToast("Pilih kategori survei di Setelan sebelum menyimpan online.", true);
        setTab("settings");
        return;
      }
      savingOnline = true;
      $("saveOnlineBtn").disabled = true;
      setSaveMessage("Menyimpan...");
      try {
        await OnlineApi.saveSurveyDraft(clone(model()), organization.id);
        persistState(false);
        setSaveMessage("Tersimpan online");
        showToast("Draft berhasil disimpan ke organisasi.");
        if (activeTab === "answers") void loadAnswers();
      } catch (error) {
        setSaveMessage("Gagal menyimpan", true);
        showToast("Gagal menyimpan draft online. " + OnlineApi.authMessage(error, "general"), true);
      } finally {
        savingOnline = false;
        $("saveOnlineBtn").disabled = false;
      }
    }

    async function publishDraft() {
      if (publishing) return;
      const organization = await requireOnlineOrganization();
      if (!organization) return;
      if (!model().survey.title.trim()) {
        showToast("Isi judul survei sebelum mempublikasikan.", true);
        setTab("settings");
        return;
      }
      if (!["academic","business","organization"].includes(model().survey.category)) {
        showToast("Pilih kategori survei sebelum mempublikasikan.", true);
        setTab("settings");
        return;
      }
      if (!model().questions.length) {
        showToast("Tambahkan minimal satu pertanyaan sebelum mempublikasikan.", true);
        setTab("questions");
        return;
      }

      publishing = true;
      $("publishBtn").disabled = true;
      setSaveMessage("Menyimpan...");
      try {
        const result = await OnlineApi.publishSurvey(clone(model()), organization.id);
        model().slug = result.slug;
        model().publication = {
          latestPublishedVersionId:result.versionId,
          latestPublishedAt:result.publishedAt || new Date().toISOString()
        };
        const record = activeSurveyRecord();
        const publishedConfig = clone(model());
        if (!record.publishedVersions.some(version => version.versionId === result.versionId)) {
          record.publishedVersions.push({
            versionId:result.versionId,
            versionNumber:result.versionNumber,
            publishedAt:result.publishedAt || new Date().toISOString(),
            config:publishedConfig
          });
        }
        persistState(false);
        setSaveMessage("Tersimpan online");
        renderVersionHistory();
        setTab("settings");
        showToast(`Survei versi ${result.versionNumber} berhasil diterbitkan. URL dan tombol berbagi tersedia di Setelan.`);
      } catch (error) {
        setSaveMessage("Gagal menyimpan", true);
        showToast("Survei gagal diterbitkan. " + OnlineApi.authMessage(error, "general"), true);
      } finally {
        publishing = false;
        $("publishBtn").disabled = false;
      }
    }

    function contactLinks(config) {
      const items = [];
      const contacts = config.organizer.contacts;
      const number = String(contacts.whatsapp || "").replace(/\D/g,"");
      if (number) items.push(`<a href="https://wa.me/${number}" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>`);
      else items.push("<span>WhatsApp belum diatur</span>");
      const email = String(contacts.email || "").trim();
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) items.push(`<a href="mailto:${escapeHTML(email)}">Email</a>`);
      else items.push("<span>Email belum diatur</span>");
      const location = String(contacts.location || "").trim();
      if (location) items.push(`<a href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(location)}" target="_blank" rel="noopener noreferrer">Lokasi ↗</a>`);
      else items.push("<span>Lokasi belum diatur</span>");
      return items.join("");
    }

    function renderPreviewBranding(config) {
      const {organizer,assets} = config;
      const bannerUrl = assets.bannerImageUrl || assets.bannerImage;
      const banner = bannerUrl
        ? `<img src="${escapeHTML(bannerUrl)}" alt="Banner survei">`
        : '<div class="banner-placeholder">Banner survei · tambahkan gambar melalui Setelan</div>';
      const organizerLogo = assets.organizerLogo
        ? `<img src="${escapeHTML(assets.organizerLogo)}" alt="Logo ${escapeHTML(organizer.name)}">`
        : escapeHTML((organizer.name || "SA").split(/\s+/).map(word => word[0] || "").join("").slice(0,3).toUpperCase());
      $("previewBranding").innerHTML = `
        <div class="preview-banner">${banner}</div>
        <div class="preview-organizer">
          <div class="preview-logo">${organizerLogo}</div>
          <div><strong>${escapeHTML(organizer.name || "Penyelenggara survei")}</strong><small>${escapeHTML(organizer.category || "")}</small></div>
        </div>
        <div class="preview-card">
          <p>Survei ini diselenggarakan oleh <strong>${escapeHTML(organizer.name || "penyelenggara survei")}</strong>.</p>
          <div class="preview-contact-row">
            <div class="preview-person"><strong>${escapeHTML(organizer.responsible.name || "Penanggung jawab belum diatur")}</strong><small>${escapeHTML(organizer.responsible.role || "")}</small></div>
            <div class="preview-contact-links">${contactLinks(config)}</div>
          </div>
        </div>
      `;
    }

    function mountPreview() {
      let root = $("previewRenderer");
      if (!root) {
        $("respondentPreview").innerHTML = '<div id="previewBranding"></div><div id="previewRenderer"></div>';
        root = $("previewRenderer");
      }
      const config = clone(model());
      try {
        previewHandle = SurveiRenderer.mount(root,config);
        renderPreviewBranding(config);
      } catch (error) {
        showToast("Preview gagal diperbarui: " + error.message,true);
      }
    }

    function openPreview() {
      $("adminMode").classList.add("hidden");
      $("previewMode").classList.remove("hidden");
      mountPreview();
      window.scrollTo({top:0,behavior:"smooth"});
    }

    function exitPreview() {
      if (previewHandle) {
        previewHandle.destroy();
        previewHandle = null;
      }
      $("previewMode").classList.add("hidden");
      $("adminMode").classList.remove("hidden");
      window.scrollTo({top:0,behavior:"smooth"});
    }

    listen($("questionList"),"click",event => {
      const actionButton = event.target.closest("[data-action]");
      if (!actionButton) {
        const row = event.target.closest(".question-row");
        if (row && row.dataset.questionId !== selectedQuestionId) {
          selectedQuestionId = row.dataset.questionId;
          renderQuestionList();
          renderQuestionEditor();
        }
        return;
      }
      const action = actionButton.dataset.action;
      const id = actionButton.dataset.id || "";
      if (action === "edit") {
        selectedQuestionId = id;
        renderQuestionList();
        renderQuestionEditor();
      } else if (action === "duplicate") duplicateQuestion(id);
      else if (action === "delete") deleteQuestion(id);
      else if (action === "move-up") moveQuestion(id,-1);
      else if (action === "move-down") moveQuestion(id,1);
      else if (action === "close-edit") {
        selectedQuestionId = "";
        renderQuestionList();
        renderQuestionEditor();
      } else if (action === "add-option") addArrayItem(actionButton.dataset.type,actionButton.dataset.key);
      else if (action === "remove-option") {
        removeArrayItem(actionButton.dataset.type,actionButton.dataset.key,Number(actionButton.dataset.index));
      }
    });

    listen(root,"click",event => {
      if (event.target.closest("#exportHtmlBtn")) exportPublishedHtml();
      if (event.target.closest("#copyPublicLinkBtn")) {
        const url = `${location.origin}/s/${encodeURIComponent(model().slug)}`;
        if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
          showToast("Clipboard tidak tersedia. Salin tautan dari alamat yang ditampilkan.", true);
        } else {
          navigator.clipboard.writeText(url)
            .then(() => showToast("Tautan survei berhasil disalin."))
            .catch(error => showToast("Gagal menyalin tautan: " + error.message, true));
        }
      }
    });

    listen($("questionList"),"dragstart",event => {
      const row = event.target.closest(".question-row");
      if (!row) return;
      dragQuestionId = row.dataset.questionId;
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain",dragQuestionId);
    });

    listen($("questionList"),"dragover",event => {
      const row = event.target.closest(".question-row");
      if (!row) return;
      event.preventDefault();
      row.classList.add("drag-over");
      event.dataTransfer.dropEffect = "move";
    });

    listen($("questionList"),"dragleave",event => {
      const row = event.target.closest(".question-row");
      if (row && !row.contains(event.relatedTarget)) row.classList.remove("drag-over");
    });

    listen($("questionList"),"drop",event => {
      const row = event.target.closest(".question-row");
      if (!row) return;
      event.preventDefault();
      row.classList.remove("drag-over");
      const sourceId = event.dataTransfer.getData("text/plain") || dragQuestionId;
      reorderQuestion(sourceId,row.dataset.questionId);
      dragQuestionId = "";
    });

    listen($("questionList"),"dragend",() => {
      dragQuestionId = "";
      root.querySelectorAll(".drag-over").forEach(row => row.classList.remove("drag-over"));
    });

    listen($("questionList"),"input",event => {
      const target = event.target;
      if (target.matches("[data-q-field]")) updateQuestionField(target);
      else if (target.matches("[data-array-type]")) updateArraySetting(target);
      else if (target.matches("[data-setting-type]")) updateScalarSetting(target);
    });

    listen($("questionList"),"change",event => {
      const target = event.target;
      if (target.matches("[data-q-field]")) updateQuestionField(target);
      else if (target.matches("[data-array-type]")) updateArraySetting(target);
      else if (target.matches("[data-setting-type]")) updateScalarSetting(target);
    });

    listen($("surveySettings"),"input",event => {
      if (event.target.matches("[data-survey-field]")) updateSurveySetting(event.target);
    });
    listen($("surveySettings"),"change",event => {
      const target = event.target;
      if (target.matches("[data-survey-field]")) updateSurveySetting(target);
      if (target.matches("[data-image-field]")) handleImageUpload(target);
    });

    listen($("surveySettings"),"click",event => {
      const button = event.target.closest("[data-action='clear-image']");
      if (!button) return;
      model().assets[button.dataset.field] = "";
      if (button.dataset.field === "bannerImage") {
        model().assets.bannerId = "";
        model().assets.bannerImageUrl = "";
      }
      renderSurveySettings();
      scheduleSave();
      showToast("Gambar dihapus dari draft lokal.");
    });

    root.querySelectorAll("[data-tab]").forEach(button => listen(button,"click",() => setTab(button.dataset.tab)));
    listen($("surveySelect"),"change",event => switchSurvey(event.target.value));
    listen($("newSurveyBtn"),"click",createNewSurvey);
    listen($("addQuestionBottom"),"click",addQuestion);
    listen($("previewBtn"),"click",openPreview);
    listen($("exitPreviewBtn"),"click",exitPreview);
    listen($("saveBtn"),"click",() => persistState(true));
    listen($("saveOnlineBtn"),"click",saveDraftOnline);
    listen($("publishBtn"),"click",publishDraft);
    listen($("accountBtn"),"click",openOnlineDialog);
    listen($("headerSurveyTitle"),"input",event => {
      model().survey.title = event.target.value;
      scheduleSave();
    });
    listen($("headerSurveyTitle"),"keydown",event => {
      if (event.key === "Enter") event.preventDefault();
    });
    listen($("moreActionsBtn"),"click",() => {
      const menu = $("moreActionsMenu");
      const opening = menu.hidden;
      menu.hidden = !opening;
      $("moreActionsBtn").setAttribute("aria-expanded", String(opening));
    });
    listen($("moreActionsMenu"),"click",event => {
      if (event.target.closest("button")) {
        $("moreActionsMenu").hidden = true;
        $("moreActionsBtn").setAttribute("aria-expanded","false");
      }
    });
    listen(document,"click",event => {
      if (!event.target.closest(".more-actions")) {
        $("moreActionsMenu").hidden = true;
        $("moreActionsBtn").setAttribute("aria-expanded","false");
      }
    });
    listen(document,"keydown",event => {
      if (event.key === "Escape") {
        $("moreActionsMenu").hidden = true;
        $("moreActionsBtn").setAttribute("aria-expanded","false");
      }
    });
    listen($("onlineSignUp"),"click",async () => {
      try {
        if (!OnlineApi.isConfigured()) throw new Error("Supabase belum dikonfigurasi.");
        const email = $("onlineEmail").value.trim();
        const password = $("onlinePassword").value;
        if (!OnlineApi.isValidEmail(email)) {
          setOnlineMessage("Format email belum benar. Periksa kembali alamat email Anda.", true);
          return;
        }
        if (!password) {
          setOnlineMessage("Kata sandi belum memenuhi ketentuan keamanan.", true);
          return;
        }
        const result = await OnlineApi.signUp(email, password);
        $("onlinePassword").value = "";
        if (result.confirmationRequired) {
          setOnlineMessage("Akun berhasil dibuat. Silakan periksa email untuk melakukan konfirmasi. Silakan buka tautan konfirmasi yang kami kirim ke email Anda.", false);
          return;
        }
        onlineUser = result.user;
        onlineOrganizations = await OnlineApi.listOrganizations();
        activeOrganizationId = onlineOrganizations[0]?.id || "";
        renderOnlineAccount();
        setOnlineMessage(onlineOrganizations.length
          ? "Akun berhasil dibuat. Pilih organisasi untuk menyimpan survei."
          : "Akun berhasil dibuat. Buat organisasi untuk menyimpan survei.", false);
      } catch (error) {
        setOnlineMessage(OnlineApi.authMessage(error, "signup"), true);
      }
    });
    listen($("onlineRecover"),"click",async () => {
      try {
        const email = $("onlineEmail").value.trim();
        if (!OnlineApi.isValidEmail(email)) {
          setOnlineMessage("Format email belum benar. Periksa kembali alamat email Anda.", true);
          return;
        }
        setOnlineMessage("Masukkan email akun Anda. Kami akan mengirimkan petunjuk untuk mengatur ulang kata sandi.");
        await OnlineApi.requestPasswordReset(email);
        setOnlineMessage("Jika alamat tersebut terdaftar, petunjuk pengaturan ulang kata sandi akan dikirim ke email Anda.", false);
      } catch (error) {
        setOnlineMessage(OnlineApi.authMessage(error, "recover"), true);
      }
    });
    listen($("createOrganizationBtn"),"click",async () => {
      try {
        const organizationId = await OnlineApi.createOrganization($("newOrganizationName").value);
        onlineOrganizations = await OnlineApi.listOrganizations();
        activeOrganizationId = organizationId;
        renderOnlineAccount();
        setOnlineMessage("Organisasi berhasil dibuat dan siap digunakan.", false);
      } catch (error) {
        setOnlineMessage(OnlineApi.authMessage(error, "general"), true);
      }
    });
    listen($("closeOnlineDialog"),"click",() => $("onlineDialog").classList.add("hidden"));
    listen($("cancelOnlineDialog"),"click",() => $("onlineDialog").classList.add("hidden"));
    listen($("onlineDialog"),"click",event => {
      if (event.target === $("onlineDialog")) $("onlineDialog").classList.add("hidden");
    });
    listen($("onlineForm"),"submit",async event => {
      event.preventDefault();
      try {
        if (!OnlineApi.isConfigured()) {
          setOnlineMessage("Supabase belum dikonfigurasi. Isi URL dan publishable key di assets/js/config.js.", true);
          return;
        }
        if (!onlineUser) {
          const email = $("onlineEmail").value.trim();
          if (!OnlineApi.isValidEmail(email)) {
            setOnlineMessage("Format email belum benar. Periksa kembali alamat email Anda.", true);
            return;
          }
          if (!$("onlinePassword").value) {
            setOnlineMessage("Email atau kata sandi tidak sesuai. Periksa kembali dan coba lagi.", true);
            return;
          }
          onlineUser = await OnlineApi.signIn(email, $("onlinePassword").value);
          $("onlinePassword").value = "";
          onlineOrganizations = await OnlineApi.listOrganizations();
          activeOrganizationId = "";
          renderOnlineAccount();
          if (!onlineOrganizations.length) {
            setOnlineMessage("Login berhasil, tetapi akun belum memiliki keanggotaan organisasi.", true);
          } else {
            setOnlineMessage("Login berhasil. Pilih organisasi untuk melanjutkan.");
          }
          return;
        }
        const selected = $("organizationSelect").value;
        if (!onlineOrganizations.some(item => item.id === selected)) {
          setOnlineMessage("Pilih organisasi yang valid.", true);
          return;
        }
        activeOrganizationId = selected;
        $("onlineDialog").classList.add("hidden");
        setOnlineMessage("");
        renderOnlineAccount();
        showToast("Organisasi online siap digunakan.");
        if (activeTab === "answers") void loadAnswers();
      } catch (error) {
        if (onlineUser) renderOnlineAccount();
        setOnlineMessage(OnlineApi.authMessage(error, "signin"), true);
      }
    });
    listen($("onlineLogout"),"click",async () => {
      try {
        await OnlineApi.signOut();
        onlineUser = null;
        onlineOrganizations = [];
        activeOrganizationId = "";
        renderOnlineAccount();
        setOnlineMessage("Anda telah keluar.");
        if (activeTab === "answers") void loadAnswers();
      } catch (error) {
        setOnlineMessage(OnlineApi.authMessage(error, "general"), true);
      }
    });
    listen($("loadBtn"),"click",() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
          showToast("Belum ada draft tersimpan di browser ini.",true);
          return;
        }
        if (!window.confirm("Muat draft lokal? Perubahan yang belum tersimpan akan diganti.")) return;
        appState = normalizeState(JSON.parse(raw));
        selectedQuestionId = "";
        renderAdmin();
        renderTabs("questions");
        persistState(false);
        setSaveMessage("Draft lokal berhasil dimuat.");
      } catch (error) {
        showToast("Draft gagal dimuat: " + error.message,true);
      }
    });
    listen($("exportBtn"),"click",exportConfig);
    listen($("importFile"),"change",event => importConfig(event.target.files && event.target.files[0]));

    selectedQuestionId = "";
    renderAdmin();
    if (needsStatePersist) persistState(false);
    else if (hasStoredState) setSaveMessage("Tersimpan lokal");
    else setSaveMessage("Belum disimpan");

    return {
      createProjectFromMaster,
      openOnlineSurvey,
      destroy() {
        window.clearTimeout(toastTimer);
        if (saveTimer) {
          window.clearTimeout(saveTimer);
          saveTimer = 0;
          persistState(false);
        }
        if (previewHandle) {
          previewHandle.destroy();
          previewHandle = null;
        }
        if (bannerGalleryHandle) {
          bannerGalleryHandle.destroy();
          bannerGalleryHandle = null;
        }
        listenerController.abort();
      }
    };
}

window.SurveiBuilder = Object.freeze({mount});
