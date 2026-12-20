(function (global, factory) {
  const api = factory();
  api.getRuntimeSource = function () {
    return "globalThis.SurveiRenderer = (" + factory.toString() + ")();";
  };
  if (typeof module === "object" && module.exports) module.exports = api;
  if (global) global.SurveiRenderer = api;
})(typeof globalThis === "object" ? globalThis : this, function () {
  "use strict";

  const QUESTION_TYPES = [
    "yesno",
    "radio",
    "checkbox",
    "scale",
    "stars",
    "choice_ae",
    "select",
    "toggle",
    "matrix",
    "ranking",
    "input",
    "datetimeupload"
  ];

  const DEFAULT_TYPE_SETTINGS = {
    yesno: { options: ["Ya", "Tidak"] },
    radio: { options: ["Pilihan 1", "Pilihan 2"] },
    checkbox: { options: ["Pilihan 1", "Pilihan 2"] },
    scale: {
      options: [
        "1 · Sangat rendah",
        "2 · Rendah",
        "3 · Sedang",
        "4 · Tinggi",
        "5 · Sangat tinggi"
      ],
      min: 1,
      max: 5,
      minLabel: "Sangat rendah",
      maxLabel: "Sangat tinggi"
    },
    stars: { count: 5 },
    choice_ae: {
      options: [
        "A · Pilihan pertama",
        "B · Pilihan kedua",
        "C · Pilihan ketiga",
        "D · Pilihan keempat",
        "E · Pilihan kelima"
      ]
    },
    select: { options: ["Pilihan 1", "Pilihan 2"] },
    toggle: { label: "Ya, saya bersedia" },
    matrix: {
      rows: ["Aspek 1", "Aspek 2"],
      cols: ["Kurang", "Cukup", "Baik", "Sangat baik"]
    },
    ranking: { options: ["Pilihan 1", "Pilihan 2", "Pilihan 3"] },
    input: { inputType: "text", placeholder: "Masukkan jawaban", min: "", max: "" },
    datetimeupload: {
      includeDate: true,
      includeTime: true,
      allowUpload: true,
      dateMin: "",
      dateMax: ""
    }
  };

  const DEFAULT_RESPONDENT_EXPERIENCE = {
    opening: {
      enabled: true,
      purpose: "",
      estimatedMinutes: "",
      privacy: ""
    },
    thankYou: {
      enabled: true,
      title: "Terima kasih atas partisipasi Anda!",
      message: "Jawaban Anda berhasil kami terima. Masukan yang Anda berikan sangat berarti bagi kami dan akan membantu proses evaluasi serta perbaikan ke depannya. Terima kasih telah meluangkan waktu untuk berpartisipasi.",
      websiteUrl: "",
      websiteButtonLabel: "Kembali ke website"
    },
    whatsappFollowUp: {
      enabled: false,
      purpose: "Pesan terima kasih atau informasi tindak lanjut terkait survei ini.",
      consentText: "Saya bersedia menerima ucapan terima kasih atau informasi tindak lanjut melalui WhatsApp.",
      message: "Terima kasih telah berpartisipasi. Jawaban Anda sangat membantu kami.",
      phoneRequired: false
    }
  };

  const FOLLOW_UP_ANSWER_KEY = "__surveiApp";
  const SURVEY_CONSENT_ERROR_KEY = "__surveyConsent";

  const STYLE = `
    .srr-survey{--srr-ink:#183247;--srr-muted:#617386;--srr-border:#d8e1e9;--srr-brand:#146c94;--srr-soft:#f4f8fb;max-width:820px;margin:0 auto;padding:16px;color:var(--srr-ink);font-family:inherit;font-size:16px;line-height:1.5}
    .srr-survey *{box-sizing:border-box}
    .srr-card,.srr-question,.srr-review-item{background:#fff;border:1px solid var(--srr-border);border-radius:12px;padding:18px;margin:0 0 14px}
    .srr-card h1,.srr-card h2,.srr-question h3{margin:0 0 8px;line-height:1.3}
    .srr-card h1{font-size:clamp(1.35rem,4vw,1.8rem)}
    .srr-muted,.srr-description,.srr-help{color:var(--srr-muted)}
    .srr-part{margin:0 0 5px;color:var(--srr-muted);font-size:.82rem}
    .srr-question h3{font-size:1.05rem}
    .srr-required{color:#b42318}
    .srr-options{display:grid;gap:8px;margin-top:12px}
    .srr-choice{display:flex;align-items:flex-start;gap:9px;padding:9px 11px;background:var(--srr-soft);border-radius:8px;cursor:pointer}
    .srr-choice input{margin-top:4px;accent-color:var(--srr-brand)}
    .srr-control,.srr-ranking select{width:100%;min-height:44px;padding:8px 10px;border:1px solid #aebdca;border-radius:7px;background:#fff;color:inherit;font:inherit}
    .srr-field{display:grid;gap:5px;margin-top:10px}
    .srr-scale-labels{display:flex;justify-content:space-between;color:var(--srr-muted);font-size:.82rem}
    .srr-stars{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin-top:12px}
    .srr-stars .srr-choice{position:relative;display:grid;flex:0 0 44px;place-items:center;min-height:44px;padding:0;background:transparent}
    .srr-stars .srr-choice input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}
    .srr-stars .srr-choice span{display:grid;place-items:center;width:40px;height:40px;border-radius:8px;font-size:1.7rem;line-height:1;color:#8795a4;transition:background .15s,color .15s}
    .srr-stars .srr-choice:hover span,.srr-stars .srr-choice[data-selected="true"] span{background:var(--color-mint,#E7F5EF);color:var(--color-primary,#176B55)}
    .srr-stars .srr-choice input:focus-visible+span{outline:2px solid var(--color-primary,#176B55);outline-offset:1px}
    .srr-datetime{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:10px 12px;margin-top:12px}
    .srr-datetime .srr-field{min-width:0;margin-top:0}
    .srr-matrix-scroll{overflow-x:auto;margin-top:10px}
    .srr-matrix{border-collapse:collapse;min-width:100%;font-size:.9rem}
    .srr-matrix th,.srr-matrix td{padding:9px;border:1px solid var(--srr-border);text-align:center}
    .srr-matrix th:first-child,.srr-matrix td:first-child{text-align:left;min-width:150px}
    .srr-matrix input{accent-color:var(--srr-brand)}
    .srr-ranking{display:grid;gap:9px;margin-top:10px}
    .srr-ranking-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(110px,.45fr);align-items:center;gap:10px}
    .srr-actions{display:flex;flex-wrap:wrap;gap:9px;margin-top:16px}
    .srr-button{min-height:44px;padding:9px 15px;border:0;border-radius:8px;background:var(--srr-brand);color:#fff;font:inherit;font-weight:650;cursor:pointer}
    .srr-button:disabled{opacity:.55;cursor:not-allowed}
    .srr-button-secondary{background:#e8eef3;color:var(--srr-ink)}
    .srr-progress-head{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:8px 0 4px;font-size:.9rem}
    .srr-progress{width:100%;height:12px;accent-color:var(--srr-brand)}
    .srr-error{color:#b42318;margin:8px 0 0}
    .srr-error:empty{display:none}
    .srr-review-item p{margin:7px 0;white-space:pre-line}
    .srr-review-item button{min-height:44px;padding:5px 9px;font:inherit}
    .srr-file-note{font-size:.9rem;color:var(--srr-muted)}
    .srr-file-picker{display:inline-flex;position:relative;align-items:center}
    .srr-file-input{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
    .srr-file-input:focus-visible+.srr-file-picker__button{outline:3px solid #146c94;outline-offset:2px}
    .srr-file-picker__button{display:inline-flex;min-height:44px;align-items:center;padding:8px 14px;border:1px solid #aebdca;border-radius:7px;background:#fff;color:var(--srr-ink);font:inherit;font-weight:650;cursor:pointer}
    .srr-file-name{overflow-wrap:anywhere;color:var(--srr-muted)}
    .srr-consent{display:flex;align-items:flex-start;gap:9px;margin-top:18px}
    .srr-consent input{margin-top:5px}
    .srr-intro-detail{padding:10px 12px;border-left:3px solid #146c94;background:#f4f8fb}
    .srr-follow-up{margin:16px 0;padding:14px;border:1px solid var(--srr-border);border-radius:10px;background:#fbfcfe}
    .srr-follow-up h2{margin:0;font-size:1.05rem}
    .srr-follow-up__phone[hidden]{display:none}
    .srr-notice{margin:10px 0;padding:12px;border:1px solid #ecd8a7;border-radius:9px;background:#fff9e9;color:#654d16}
    .srr-actions a{text-align:center;text-decoration:none}
    .srr-success-mark{font-size:2rem;color:#137547}
    @media(max-width:520px){.srr-survey{padding:10px}.srr-card,.srr-question,.srr-review-item{padding:14px}.srr-ranking-row{grid-template-columns:1fr}.srr-actions .srr-button{flex:1 1 100%}}
  `;

  const mountedRoots = new WeakMap();

  function isRecord(value) {
    return Boolean(value) && typeof value === "object" && !Array.isArray(value);
  }

  function safeWebsiteUrl(value) {
    if (typeof value !== "string" || !value.trim()) return "";
    try {
      const url = new URL(value.trim());
      return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password
        ? url.href
        : "";
    } catch {
      return "";
    }
  }

  function cloneJson(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function makeError(message) {
    return new Error("SurveiRenderer: " + message);
  }

  function isValidDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parsed = new Date(value + "T00:00:00.000Z");
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  }

  function dateToDisplay(value) {
    if (!isValidDate(value)) return value;
    const [year, month, day] = value.split("-");
    return day + "/" + month + "/" + year;
  }

  function dateToISO(value) {
    if (typeof value !== "string") return "";
    const match = value.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (!match) return value.trim();
    const iso = match[3] + "-" + match[2] + "-" + match[1];
    return isValidDate(iso) ? iso : value.trim();
  }

  function numberFromSetting(value, label) {
    if (value === "" || value === undefined || value === null) return null;
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) throw makeError(label + " harus berupa angka finite.");
    return parsed;
  }

  function defaultSettingsFor(type, legacyQuestion) {
    const settings = cloneJson(DEFAULT_TYPE_SETTINGS[type]);
    if (!legacyQuestion) return settings;

    if (
      ["radio", "checkbox", "scale", "choice_ae", "select", "ranking"].includes(type) &&
      Array.isArray(legacyQuestion.opts)
    ) {
      settings.options = legacyQuestion.opts.slice();
    }
    if (type === "matrix") {
      if (Array.isArray(legacyQuestion.rows)) settings.rows = legacyQuestion.rows.slice();
      if (Array.isArray(legacyQuestion.cols)) settings.cols = legacyQuestion.cols.slice();
    }
    if (type === "input") {
      settings.inputType = legacyQuestion.inputType || "text";
      settings.placeholder = legacyQuestion.placeholder || "Masukkan jawaban";
    }
    return settings;
  }

  function getActiveSettings(question, legacyQuestion) {
    const defaults = defaultSettingsFor(question.type, legacyQuestion);
    const allSettings = question.typeSettings;
    const provided = allSettings && Object.prototype.hasOwnProperty.call(allSettings, question.type)
      ? allSettings[question.type]
      : {};
    return Object.assign({}, defaults, provided);
  }

  function validateTypeSettingsShape(typeSettings, questionLabel) {
    if (typeSettings === undefined) return;
    if (!isRecord(typeSettings)) {
      throw makeError("typeSettings pertanyaan " + questionLabel + " harus berupa objek.");
    }
    QUESTION_TYPES.forEach(type => {
      if (Object.prototype.hasOwnProperty.call(typeSettings, type) && !isRecord(typeSettings[type])) {
        throw makeError("typeSettings." + type + " pertanyaan " + questionLabel + " harus berupa objek.");
      }
    });
  }

  function validateQuestionSettings(question) {
    try {
      validateSettings(question);
    } catch (error) {
      const message = error && error.message ? error.message.replace(/^SurveiRenderer:\s*/, "") : String(error);
      throw makeError("Pertanyaan " + (question.questionId || question.title) + ": " + message);
    }
  }

  function validateSettings(question) {
    const settings = question.settings;
    const type = question.type;
    const optionTypes = ["yesno", "radio", "checkbox", "scale", "choice_ae", "select", "ranking"];

    if (optionTypes.includes(type)) {
      if (!Array.isArray(settings.options) || settings.options.length === 0) {
        throw makeError("typeSettings." + type + ".options harus berisi setidaknya satu opsi.");
      }
      if (!settings.options.every(option => typeof option === "string" && option.trim())) {
        throw makeError("Semua opsi " + type + " harus berupa string.");
      }
    }

    if (type === "stars") {
      const count = Number(settings.count);
      if (!Number.isInteger(count) || count < 1 || count > 10) {
        throw makeError("typeSettings.stars.count harus berupa bilangan bulat 1 sampai 10.");
      }
      question.settings.count = count;
    }

    if (type === "toggle" && typeof settings.label !== "string") {
      throw makeError("typeSettings.toggle.label harus berupa string.");
    }

    if (type === "matrix") {
      if (!Array.isArray(settings.rows) || settings.rows.length === 0 ||
          !Array.isArray(settings.cols) || settings.cols.length === 0) {
        throw makeError("Matriks harus memiliki setidaknya satu baris dan satu kolom.");
      }
      if (!settings.rows.every(row => typeof row === "string" && row.trim()) ||
          !settings.cols.every(col => typeof col === "string" && col.trim())) {
        throw makeError("Label baris dan kolom matriks harus berupa string yang tidak kosong.");
      }
      if (new Set(settings.rows).size !== settings.rows.length) {
        throw makeError("Label baris matriks harus unik agar jawaban dapat dibedakan.");
      }
    }

    if (type === "input") {
      if (!["text", "number"].includes(settings.inputType)) {
        throw makeError("typeSettings.input.inputType yang didukung adalah text atau number.");
      }
      if (typeof settings.placeholder !== "string") {
        throw makeError("typeSettings.input.placeholder harus berupa string.");
      }
      if (settings.inputType === "number") {
        const min = numberFromSetting(settings.min, "typeSettings.input.min");
        const max = numberFromSetting(settings.max, "typeSettings.input.max");
        if (min !== null && max !== null && min > max) {
          throw makeError("typeSettings.input.min tidak boleh lebih besar dari max.");
        }
      }
    }

    if (type === "datetimeupload") {
      for (const key of ["includeDate", "includeTime", "allowUpload"]) {
        if (typeof settings[key] !== "boolean") {
          throw makeError("typeSettings.datetimeupload." + key + " harus berupa boolean.");
        }
      }
      if (!settings.includeDate && !settings.includeTime && !settings.allowUpload) {
        throw makeError("Tanggal, waktu, dan unggah tidak boleh dinonaktifkan bersamaan.");
      }
      for (const key of ["dateMin", "dateMax"]) {
        if (typeof settings[key] !== "string" || (settings[key] && !isValidDate(settings[key]))) {
          throw makeError("typeSettings.datetimeupload." + key + " harus berupa tanggal YYYY-MM-DD atau string kosong.");
        }
      }
      if (settings.dateMin && settings.dateMax && settings.dateMin > settings.dateMax) {
        throw makeError("typeSettings.datetimeupload.dateMin tidak boleh setelah dateMax.");
      }
    }
  }

  function requireRecordField(source, field, label) {
    if (!Object.prototype.hasOwnProperty.call(source, field) || !isRecord(source[field])) {
      throw makeError(label + "." + field + " wajib berupa objek.");
    }
    return source[field];
  }

  function validateStringFields(source, fields, label, nonEmptyFields) {
    const nonEmpty = new Set(nonEmptyFields || []);
    fields.forEach(field => {
      if (!Object.prototype.hasOwnProperty.call(source, field) || typeof source[field] !== "string") {
        throw makeError(label + "." + field + " wajib berupa string.");
      }
      if (nonEmpty.has(field) && !source[field].trim()) {
        throw makeError(label + "." + field + " tidak boleh kosong.");
      }
    });
  }

  function respondentExperienceSettings(source) {
    if (source === undefined) return cloneJson(DEFAULT_RESPONDENT_EXPERIENCE);
    if (!isRecord(source)) throw makeError("respondentExperience harus berupa objek.");

    const result = {};
    for (const section of Object.keys(DEFAULT_RESPONDENT_EXPERIENCE)) {
      const defaults = DEFAULT_RESPONDENT_EXPERIENCE[section];
      const incoming = source[section] === undefined ? {} : source[section];
      if (!isRecord(incoming)) {
        throw makeError("respondentExperience." + section + " harus berupa objek.");
      }
      result[section] = { ...defaults, ...incoming };
      for (const [key, defaultValue] of Object.entries(defaults)) {
        if (section === "thankYou" && key === "websiteUrl" && result[section][key] === null) {
          result[section][key] = "";
        }
        if (typeof result[section][key] !== typeof defaultValue) {
          throw makeError("respondentExperience." + section + "." + key + " memiliki tipe yang tidak valid.");
        }
      }
    }
    const estimate = result.opening.estimatedMinutes;
    if (estimate !== "" && (!/^\d{1,3}$/.test(estimate) || Number(estimate) < 1)) {
      throw makeError("Estimasi waktu harus berupa angka menit yang positif.");
    }
    const websiteUrl = result.thankYou.websiteUrl.trim();
    if (websiteUrl) {
      let website;
      try {
        website = new URL(websiteUrl);
      } catch {
        throw makeError("Tautan website penyelenggara tidak valid.");
      }
      if (!["http:", "https:"].includes(website.protocol) || website.username || website.password) {
        throw makeError("Tautan website penyelenggara harus menggunakan HTTP atau HTTPS.");
      }
      result.thankYou.websiteUrl = website.href;
    } else {
      result.thankYou.websiteUrl = "";
    }
    return result;
  }

  function adaptV2(config) {
    if (!isRecord(config) || config.schemaVersion !== 2) {
      throw makeError("Konfigurasi v2 harus memiliki schemaVersion 2.");
    }
    if (typeof config.surveyId !== "string" || !config.surveyId.trim()) {
      throw makeError("Konfigurasi v2 harus memiliki surveyId.");
    }
    if (typeof config.slug !== "string") {
      throw makeError("Konfigurasi v2 harus memiliki slug berupa string.");
    }
    const survey = requireRecordField(config, "survey", "Konfigurasi v2");
    validateStringFields(survey, ["title", "description", "surveyInfo", "consent"], "survey", ["title"]);
    if (!Object.prototype.hasOwnProperty.call(survey, "criteria") || !Array.isArray(survey.criteria) ||
        !survey.criteria.every(item => typeof item === "string")) {
      throw makeError("survey.criteria wajib berupa daftar string.");
    }
    const organizer = requireRecordField(config, "organizer", "Konfigurasi v2");
    validateStringFields(organizer, ["name", "category"], "organizer", ["name"]);
    const responsible = requireRecordField(organizer, "responsible", "organizer");
    validateStringFields(responsible, ["name", "role"], "organizer.responsible", ["name", "role"]);
    const contacts = requireRecordField(organizer, "contacts", "organizer");
    validateStringFields(contacts, ["whatsapp", "email", "location"], "organizer.contacts");
    const assets = requireRecordField(config, "assets", "Konfigurasi v2");
    validateStringFields(assets, ["bannerImage", "organizerLogo"], "assets");
    const openGraph = requireRecordField(config, "openGraph", "Konfigurasi v2");
    validateStringFields(openGraph, ["title", "description", "image"], "openGraph");
    const publication = requireRecordField(config, "publication", "Konfigurasi v2");
    validateStringFields(publication, ["latestPublishedVersionId", "latestPublishedAt"], "publication");
    const respondentExperience = respondentExperienceSettings(config.respondentExperience);
    if (!Array.isArray(config.questions)) throw makeError("Konfigurasi v2 harus memiliki daftar questions.");

    const ids = new Set();
    const questions = config.questions.map((source, index) => {
      if (!isRecord(source)) throw makeError("Pertanyaan ke-" + (index + 1) + " harus berupa objek.");
      if (typeof source.questionId !== "string" || !source.questionId.trim() ||
          source.questionId !== source.questionId.trim()) {
        throw makeError("Pertanyaan ke-" + (index + 1) + " harus memiliki questionId yang valid.");
      }
      if (ids.has(source.questionId)) throw makeError("questionId duplikat: " + source.questionId + ".");
      ids.add(source.questionId);
      if (!QUESTION_TYPES.includes(source.type)) throw makeError("Tipe pertanyaan tidak dikenal: " + String(source.type) + ".");
      if (typeof source.title !== "string" || typeof source.description !== "string" ||
          typeof source.required !== "boolean") {
        throw makeError("Pertanyaan " + source.questionId + " harus memiliki title, description, dan required yang benar.");
      }
      validateTypeSettingsShape(source.typeSettings, source.questionId);
      const question = {
        questionId: source.questionId,
        type: source.type,
        title: source.title,
        description: source.description,
        required: source.required,
        part: "",
        settings: getActiveSettings(source)
      };
      validateQuestionSettings(question);
      return question;
    });
    if (respondentExperience.whatsappFollowUp.enabled &&
        questions.some(question => question.questionId === FOLLOW_UP_ANSWER_KEY)) {
      throw makeError("questionId __surveiApp dipakai untuk metadata tindak lanjut dan tidak boleh menjadi ID pertanyaan.");
    }
    if (!respondentExperience.opening.enabled &&
        questions.some(question => question.questionId === SURVEY_CONSENT_ERROR_KEY)) {
      throw makeError("questionId __surveyConsent dicadangkan untuk validasi persetujuan responden.");
    }

    return {
      surveyId: config.surveyId,
      survey: config.survey,
      organizer: config.organizer,
      respondentExperience,
      questions,
      format: "v2"
    };
  }

  function adaptLegacy(config, options) {
    if (!isRecord(config) || !Array.isArray(config.questions)) {
      throw makeError("Konfigurasi legacy harus memiliki daftar questions.");
    }
    const legacySurveyId = options.legacySurveyId !== undefined ? options.legacySurveyId : config.surveyId;
    if (legacySurveyId !== undefined && (typeof legacySurveyId !== "string" || !legacySurveyId.trim())) {
      throw makeError("options.legacySurveyId harus berupa string yang tidak kosong.");
    }
    const explicitIds = options.legacyQuestionIds === undefined ? {} : options.legacyQuestionIds;
    if (!isRecord(explicitIds)) throw makeError("options.legacyQuestionIds harus berupa objek key-ke-questionId.");
    if (!legacySurveyId && !config.questions.every(question =>
      question && (
        question.questionId ||
        (question.key && explicitIds[question.key]) ||
        (question.id && explicitIds[question.id])
      )
    )) {
      throw makeError("Untuk pertanyaan legacy berbasis key, options.legacySurveyId wajib agar ID stabil.");
    }

    const ids = new Set();
    const questions = config.questions.map((source, index) => {
      if (!isRecord(source)) throw makeError("Pertanyaan legacy ke-" + (index + 1) + " harus berupa objek.");
      const legacyKey = source.key || source.questionId || source.id;
      if (typeof legacyKey !== "string" || !legacyKey.trim()) {
        throw makeError("Pertanyaan legacy ke-" + (index + 1) + " harus memiliki key atau ID.");
      }
      if (!QUESTION_TYPES.includes(source.type)) throw makeError("Tipe legacy tidak dikenal: " + String(source.type) + ".");

      const hasMappedId = Object.prototype.hasOwnProperty.call(explicitIds, legacyKey);
      const mappedId = hasMappedId ? explicitIds[legacyKey] : undefined;
      const questionId = hasMappedId ? mappedId : source.questionId ||
        "legacy:" + String(legacySurveyId) + ":" + legacyKey;
      if (typeof questionId !== "string" || !questionId.trim()) {
        throw makeError("Mapping legacy untuk " + legacyKey + " harus menghasilkan questionId string.");
      }
      if (ids.has(questionId)) throw makeError("questionId legacy duplikat: " + questionId + ".");
      ids.add(questionId);

      validateTypeSettingsShape(source.typeSettings, legacyKey);
      const rawSettings = source.typeSettings === undefined ? {} : cloneJson(source.typeSettings);
      const defaults = defaultSettingsFor(source.type, source);
      const activeProvided = Object.prototype.hasOwnProperty.call(rawSettings, source.type)
        ? rawSettings[source.type]
        : {};
      rawSettings[source.type] = Object.assign({}, defaults, activeProvided);
      const question = {
        questionId,
        type: source.type,
        title: String(source.q || source.title || ""),
        description: String(source.description || ""),
        required: source.required !== false,
        part: typeof source.part === "string" ? source.part : "",
        settings: rawSettings[source.type]
      };
      if (!question.title) throw makeError("Pertanyaan legacy " + legacyKey + " harus memiliki q atau title.");
      validateQuestionSettings(question);
      return question;
    });

    const legacySurvey = isRecord(config.survey) ? config.survey : {};
    return {
      surveyId: String(legacySurveyId || "legacy-survey"),
      survey: {
        title: String(options.title || legacySurvey.title || "Survei"),
        description: String(legacySurvey.description || ""),
        surveyInfo: String(legacySurvey.surveyInfo || ""),
        criteria: Array.isArray(legacySurvey.criteria) ? legacySurvey.criteria : [],
        consent: String(legacySurvey.consent || "Saya bersedia berpartisipasi.")
      },
      respondentExperience: cloneJson(DEFAULT_RESPONDENT_EXPERIENCE),
      organizer: isRecord(config.organizer) ? config.organizer : { name: "" },
      questions,
      format: "legacy"
    };
  }

  function adaptConfig(config, options) {
    if (!isRecord(config)) throw makeError("config harus berupa objek.");
    if (config.schemaVersion === 2) return adaptV2(config);
    if (config.schemaVersion === undefined || config.schemaVersion === 1) {
      return adaptLegacy(config, options);
    }
    throw makeError("Schema version tidak didukung: " + String(config.schemaVersion) + ".");
  }

  function emptyAnswer(question) {
    switch (question.type) {
      case "checkbox":
        return [];
      case "toggle":
        return null;
      case "matrix": {
        const result = {};
        question.settings.rows.forEach(row => { result[row] = ""; });
        return result;
      }
      case "ranking":
        return question.settings.options.map(() => "");
      case "datetimeupload":
        return { date: "", time: "", file: "" };
      default:
        return "";
    }
  }

  function hasText(value) {
    return typeof value === "string" && value.trim().length > 0;
  }

  function hasAnswer(question, value) {
    switch (question.type) {
      case "checkbox":
        return Array.isArray(value) && value.some(hasText);
      case "toggle":
        return value === true || value === false;
      case "matrix":
        return isRecord(value) && Object.values(value).some(hasText);
      case "ranking":
        return Array.isArray(value) && value.some(hasText);
      case "datetimeupload":
        return isRecord(value) && [value.date, value.time, value.file].some(hasText);
      default:
        return hasText(value);
    }
  }

  function errorFor(question, code, message) {
    return { questionId: question.questionId, code, message };
  }

  function validISOTime(value) {
    return typeof value === "string" &&
      /^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?$/.test(value);
  }

  function validateQuestion(question, value) {
    const empty = !hasAnswer(question, value);
    const errors = [];
    if (empty) {
      if (question.required) {
        errors.push(errorFor(question, "required",
          "Pertanyaan ini belum dijawab. Silakan lengkapi sebelum mengirim survei."));
      }
      return { questionId: question.questionId, empty: true, valid: errors.length === 0, errors };
    }

    const settings = question.settings;
    const allowed = settings.options || [];

    switch (question.type) {
      case "yesno":
      case "radio":
      case "scale":
      case "choice_ae":
      case "select":
        if (typeof value !== "string" || !allowed.includes(value)) {
          errors.push(errorFor(question, "invalid_option", "Pilih salah satu opsi yang tersedia."));
        }
        break;

      case "checkbox":
        if (!Array.isArray(value) || !value.every(item => typeof item === "string" && allowed.includes(item))) {
          errors.push(errorFor(question, "invalid_option", "Pilihan berisi opsi yang tidak tersedia."));
        } else if (new Set(value).size !== value.length) {
          errors.push(errorFor(question, "duplicate_option", "Pilihan tidak boleh berulang."));
        }
        break;

      case "stars": {
        const score = typeof value === "string" && /^\d+$/.test(value) ? Number(value) : NaN;
        if (!Number.isInteger(score) || score < 1 || score > settings.count) {
          errors.push(errorFor(question, "invalid_option", "Pilih nilai bintang yang tersedia."));
        }
        break;
      }

      case "toggle":
        if (typeof value !== "boolean") {
          errors.push(errorFor(question, "invalid_option", "Pilih Ya atau Tidak."));
        }
        break;

      case "matrix": {
        if (!isRecord(value)) {
          errors.push(errorFor(question, "matrix_incomplete", "Lengkapi semua baris matriks."));
          break;
        }
        const missing = settings.rows.some(row => !hasText(value[row]));
        if (missing) errors.push(errorFor(question, "matrix_incomplete", "Lengkapi semua baris matriks."));
        if (settings.rows.some(row => hasText(value[row]) && !settings.cols.includes(value[row]))) {
          errors.push(errorFor(question, "invalid_option", "Matriks berisi pilihan kolom yang tidak tersedia."));
        }
        break;
      }

      case "ranking": {
        if (!Array.isArray(value) || value.length !== settings.options.length ||
            value.some(rank => !hasText(rank))) {
          errors.push(errorFor(question, "ranking_incomplete", "Tentukan urutan untuk semua item."));
          break;
        }
        if (new Set(value).size !== value.length) {
          errors.push(errorFor(question, "ranking_duplicate", "Setiap item harus memiliki urutan berbeda."));
        }
        const expected = new Set(settings.options.map((_, index) => String(index + 1)));
        if (value.some(rank => typeof rank !== "string" || !expected.has(rank))) {
          errors.push(errorFor(question, "ranking_out_of_range", "Urutan ranking harus berupa permutasi dari 1 sampai jumlah item."));
        }
        break;
      }

      case "input": {
        if (typeof value !== "string") {
          errors.push(errorFor(question, "invalid_input", "Jawaban harus berupa teks."));
          break;
        }
        if (settings.inputType === "number") {
          const trimmed = value.trim();
          const numericPattern = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;
          const number = numericPattern.test(trimmed) ? Number(trimmed) : NaN;
          if (!Number.isFinite(number)) {
            errors.push(errorFor(question, "invalid_number", "Masukkan angka yang valid."));
            break;
          }
          const min = numberFromSetting(settings.min, "typeSettings.input.min");
          const max = numberFromSetting(settings.max, "typeSettings.input.max");
          if (min !== null && number < min) errors.push(errorFor(question, "below_min", "Nilai lebih kecil dari batas minimum."));
          if (max !== null && number > max) errors.push(errorFor(question, "above_max", "Nilai lebih besar dari batas maksimum."));
        }
        break;
      }

      case "datetimeupload": {
        if (!isRecord(value)) {
          errors.push(errorFor(question, "datetime_incomplete", "Lengkapi tanggal dan waktu yang diminta."));
          break;
        }
        const date = typeof value.date === "string" ? value.date : "";
        const time = typeof value.time === "string" ? value.time : "";
        const file = typeof value.file === "string" ? value.file : "";
        const missingDate = settings.includeDate && !hasText(date);
        const missingTime = settings.includeTime && !hasText(time);
        if (missingDate || missingTime) {
          errors.push(errorFor(question, "datetime_incomplete", "Lengkapi tanggal dan waktu yang diminta."));
        }
        if (settings.includeDate && hasText(date)) {
          if (!isValidDate(date)) {
            errors.push(errorFor(question, "invalid_date", "Pilih tanggal yang valid."));
          } else {
            if (settings.dateMin && date < settings.dateMin) {
              errors.push(errorFor(question, "date_before_min", "Tanggal lebih awal dari batas minimum."));
            }
            if (settings.dateMax && date > settings.dateMax) {
              errors.push(errorFor(question, "date_after_max", "Tanggal melewati batas maksimum."));
            }
          }
        }
        if (settings.includeTime && hasText(time) && !validISOTime(time)) {
          errors.push(errorFor(question, "invalid_time", "Masukkan waktu yang valid."));
        }
        if (value.file !== undefined && typeof value.file !== "string") {
          errors.push(errorFor(question, "invalid_file_name", "Nama file lokal tidak valid."));
        }
        if (!settings.allowUpload && hasText(file)) {
          errors.push(errorFor(question, "upload_not_allowed", "Pertanyaan ini tidak menerima pilihan berkas."));
        }
        break;
      }
    }

    return { questionId: question.questionId, empty: false, valid: errors.length === 0, errors };
  }

  function isValidWhatsAppNumber(value) {
    if (typeof value !== "string" || !value.trim() ||
        value.length > 32 ||
        !/^\+?[\d\s().-]+$/.test(value.trim())) return false;
    const digits = value.replace(/\D/g, "");
    return digits.length >= 8 && digits.length <= 15;
  }

  function validateAnswers(config, answers, options) {
    const adapted = adaptConfig(config, options || {});
    if (!isRecord(answers)) throw makeError("Jawaban harus berupa objek questionId-ke-jawaban.");
    if (new TextEncoder().encode(JSON.stringify(answers)).length > 64 * 1024) {
      return {
        valid: false,
        errors: [{
          questionId: "__payload",
          code: "payload_too_large",
          message: "Jawaban terlalu panjang. Ringkas isian sebelum mengirim survei."
        }],
        results: []
      };
    }

    const questionIds = new Set(adapted.questions.map(question => question.questionId));
    const followUpEnabled = adapted.respondentExperience.whatsappFollowUp.enabled;
    const errors = Object.keys(answers)
      .filter(questionId => !questionIds.has(questionId) &&
        !(followUpEnabled && questionId === FOLLOW_UP_ANSWER_KEY))
      .map(questionId => ({
        questionId,
        code: "unknown_question",
        message: "Jawaban merujuk ke pertanyaan yang tidak tersedia."
      }));
    const results = adapted.questions.map(question => validateQuestion(
      question,
      Object.prototype.hasOwnProperty.call(answers, question.questionId)
        ? answers[question.questionId]
        : emptyAnswer(question)
    ));
    results.forEach(result => errors.push(...result.errors));

    if (followUpEnabled) {
    const value = answers[FOLLOW_UP_ANSWER_KEY];
    const followUp = isRecord(value) ? value.whatsappFollowUp : null;
    if (!isRecord(value) || Object.keys(value).length !== 1 ||
        !isRecord(followUp) ||
        Object.keys(followUp).some(key => !["consented", "phone"].includes(key)) ||
        typeof followUp.consented !== "boolean" ||
        typeof followUp.phone !== "string") {
      errors.push({
        questionId: FOLLOW_UP_ANSWER_KEY,
        code: "invalid_follow_up",
        message: "Persetujuan dan nomor WhatsApp tidak valid."
      });
    } else if (!followUp.consented && followUp.phone !== "") {
      errors.push({
        questionId: FOLLOW_UP_ANSWER_KEY,
        code: "phone_without_consent",
        message: "Nomor WhatsApp hanya dapat disimpan jika Anda menyetujui tindak lanjut."
      });
    } else if (followUp.consented && followUp.phone &&
        !isValidWhatsAppNumber(followUp.phone)) {
      errors.push({
        questionId: FOLLOW_UP_ANSWER_KEY,
        code: "invalid_follow_up_phone",
        message: "Masukkan nomor WhatsApp yang valid."
      });
    } else if (followUp.consented &&
        adapted.respondentExperience.whatsappFollowUp.phoneRequired &&
        !followUp.phone.trim()) {
      errors.push({
        questionId: FOLLOW_UP_ANSWER_KEY,
        code: "required_follow_up_phone",
        message: "Nomor WhatsApp diperlukan setelah Anda menyetujui tindak lanjut."
      });
    }
    }

    return { valid: errors.length === 0, errors, results };
  }

  function messageForErrors(errors) {
    return errors.map(error => error.message).join(" ");
  }

  function makeElement(doc, tag, className, text) {
    const node = doc.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function makeButton(doc, text, action, secondary) {
    const button = makeElement(doc, "button", secondary ? "srr-button srr-button-secondary" : "srr-button", text);
    button.type = "button";
    button.dataset.action = action;
    return button;
  }

  function addTextChoice(doc, parent, question, index, value, inputType, checked, name, labelText) {
    const label = makeElement(doc, "label", "srr-choice");
    const input = doc.createElement("input");
    input.type = inputType;
    input.name = name;
    input.value = value;
    input.checked = Boolean(checked);
    input.dataset.questionIndex = String(index);
    input.setAttribute("aria-label", labelText || value);
    if (question.required) input.setAttribute("aria-required", "true");
    label.appendChild(input);
    label.appendChild(makeElement(doc, "span", "", labelText || value));
    parent.appendChild(label);
    return input;
  }

  function renderQuestionControl(doc, question, index, answer) {
    const settings = question.settings;
    const holder = makeElement(doc, "div", "srr-options");
    const name = "answer-" + index;

    if (["yesno", "radio", "scale", "choice_ae"].includes(question.type)) {
      settings.options.forEach(option => {
        addTextChoice(doc, holder, question, index, option, "radio", answer === option, name);
      });
      if (question.type === "scale") {
        const labels = makeElement(doc, "div", "srr-scale-labels");
        labels.appendChild(makeElement(doc, "span", "", settings.minLabel || ""));
        labels.appendChild(makeElement(doc, "span", "", settings.maxLabel || ""));
        holder.appendChild(labels);
      }
      return holder;
    }

    if (question.type === "checkbox") {
      const selected = Array.isArray(answer) ? answer : [];
      settings.options.forEach(option => {
        addTextChoice(doc, holder, question, index, option, "checkbox", selected.includes(option), name);
      });
      return holder;
    }

    if (question.type === "stars") {
      holder.classList.add("srr-stars");
      for (let score = 1; score <= settings.count; score += 1) {
        const label = makeElement(doc, "label", "srr-choice");
        label.dataset.starScore = String(score);
        label.dataset.selected = String(score <= Number(answer || 0));
        const input = doc.createElement("input");
        input.type = "radio";
        input.name = name;
        input.value = String(score);
        input.checked = String(answer || "") === String(score);
        input.dataset.questionIndex = String(index);
        input.setAttribute("aria-label", score + " dari " + settings.count + " bintang");
        if (question.required) input.setAttribute("aria-required", "true");
        label.appendChild(input);
        label.appendChild(makeElement(doc, "span", "", "★"));
        holder.appendChild(label);
      }
      return holder;
    }

    if (question.type === "select") {
      const select = doc.createElement("select");
      select.className = "srr-control";
      select.name = name;
      select.dataset.questionIndex = String(index);
      select.setAttribute("aria-label", question.title);
      const placeholder = makeElement(doc, "option", "", "Pilih jawaban");
      placeholder.value = "";
      select.appendChild(placeholder);
      settings.options.forEach(option => {
        const item = makeElement(doc, "option", "", option);
        item.value = option;
        select.appendChild(item);
      });
      select.value = typeof answer === "string" ? answer : "";
      const label = makeElement(doc, "label", "srr-field", "Pilih jawaban");
      label.appendChild(select);
      return label;
    }

    if (question.type === "toggle") {
      const current = typeof answer === "boolean" ? answer : null;
      const yesLabel = settings.label || "Ya";
      addTextChoice(doc, holder, question, index, "true", "radio", current === true, name, yesLabel);
      addTextChoice(doc, holder, question, index, "false", "radio", current === false, name, "Tidak");
      return holder;
    }

    if (question.type === "matrix") {
      const scroll = makeElement(doc, "div", "srr-matrix-scroll");
      const table = makeElement(doc, "table", "srr-matrix");
      const thead = doc.createElement("thead");
      const headerRow = doc.createElement("tr");
      headerRow.appendChild(makeElement(doc, "th", "", "Aspek"));
      settings.cols.forEach(col => headerRow.appendChild(makeElement(doc, "th", "", col)));
      thead.appendChild(headerRow);
      table.appendChild(thead);

      const tbody = doc.createElement("tbody");
      settings.rows.forEach((row, rowIndex) => {
        const tr = doc.createElement("tr");
        tr.appendChild(makeElement(doc, "td", "", row));
        settings.cols.forEach((col, colIndex) => {
          const td = doc.createElement("td");
          const input = doc.createElement("input");
          input.type = "radio";
          input.name = "matrix-" + index + "-" + rowIndex;
          input.value = col;
          input.checked = isRecord(answer) && answer[row] === col;
          input.dataset.questionIndex = String(index);
          input.setAttribute("aria-label", row + ": " + col);
          if (question.required) input.setAttribute("aria-required", "true");
          td.appendChild(input);
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      scroll.appendChild(table);
      return scroll;
    }

    if (question.type === "ranking") {
      const list = makeElement(doc, "div", "srr-ranking");
      settings.options.forEach((option, optionIndex) => {
        const row = makeElement(doc, "label", "srr-ranking-row");
        row.appendChild(makeElement(doc, "span", "", option));
        const select = doc.createElement("select");
        select.className = "srr-control";
        select.name = "ranking-" + index + "-" + optionIndex;
        select.dataset.questionIndex = String(index);
        const placeholder = makeElement(doc, "option", "", "Pilih urutan");
        placeholder.value = "";
        select.appendChild(placeholder);
        settings.options.forEach((_, rankIndex) => {
          const item = makeElement(doc, "option", "", String(rankIndex + 1));
          item.value = String(rankIndex + 1);
          select.appendChild(item);
        });
        select.value = Array.isArray(answer) ? answer[optionIndex] || "" : "";
        row.appendChild(select);
        list.appendChild(row);
      });
      return list;
    }

    if (question.type === "input") {
      const input = doc.createElement("input");
      input.className = "srr-control";
      input.type = settings.inputType;
      input.name = name;
      input.value = typeof answer === "string" ? answer : "";
      input.placeholder = settings.placeholder;
      input.dataset.questionIndex = String(index);
      input.setAttribute("aria-label", question.title);
      if (settings.inputType === "number") {
        input.step = "any";
        if (settings.min !== "" && settings.min !== undefined) input.min = String(settings.min);
        if (settings.max !== "" && settings.max !== undefined) input.max = String(settings.max);
      }
      const label = makeElement(doc, "label", "srr-field", "Jawaban");
      label.appendChild(input);
      return label;
    }

    if (question.type === "datetimeupload") {
      const fields = makeElement(doc, "div", "srr-datetime");
      const current = isRecord(answer) ? answer : {};
      if (settings.includeDate) {
        const label = makeElement(doc, "label", "srr-field", "Tanggal kegiatan (Tanggal/Bulan/Tahun)");
        const input = doc.createElement("input");
        input.className = "srr-control";
        input.type = "date";
        input.name = "date-" + index;
        input.value = typeof current.date === "string" ? current.date : "";
        if (settings.dateMin) input.min = settings.dateMin;
        if (settings.dateMax) input.max = settings.dateMax;
        input.setAttribute("lang", "id");
        input.setAttribute("aria-label", "Tanggal kegiatan");
        input.dataset.questionIndex = String(index);
        if (question.required) input.setAttribute("aria-required", "true");
        label.appendChild(input);
        fields.appendChild(label);
      }
      if (settings.includeTime) {
        const label = makeElement(doc, "label", "srr-field", "Waktu kegiatan");
        const input = doc.createElement("input");
        input.className = "srr-control";
        input.type = "time";
        input.name = "time-" + index;
        input.value = typeof current.time === "string" ? current.time : "";
        input.dataset.questionIndex = String(index);
        if (question.required) input.setAttribute("aria-required", "true");
        label.appendChild(input);
        fields.appendChild(label);
      }
      if (settings.allowUpload) {
        const label = makeElement(doc, "div", "srr-field", "Berkas (opsional)");
        const picker = makeElement(doc, "label", "srr-file-picker");
        const input = doc.createElement("input");
        input.className = "srr-file-input";
        input.type = "file";
        input.name = "file-" + index;
        input.accept = "image/*,.pdf";
        input.setAttribute("aria-label", "Pilih file, maksimal 8 MB");
        input.dataset.questionIndex = String(index);
        picker.appendChild(input);
        picker.appendChild(makeElement(doc, "span", "srr-file-picker__button", "Pilih file"));
        label.appendChild(picker);
        label.appendChild(makeElement(doc, "span", "srr-file-name", hasText(current.file) ? current.file : "Belum ada file dipilih"));
        const fileError = makeElement(doc, "p", "srr-file-error srr-error");
        fileError.setAttribute("role", "alert");
        label.appendChild(fileError);
        fields.appendChild(label);
        if (hasText(current.file)) {
          fields.appendChild(makeElement(doc, "p", "srr-file-note", "Nama berkas disimpan bersama jawaban. Berkasnya tidak diunggah."));
          const clear = makeButton(doc, "Hapus nama berkas dari jawaban sementara", "clear-file", true);
          clear.dataset.questionIndex = String(index);
          fields.appendChild(clear);
        }
      }
      return fields;
    }

    throw makeError("Tipe pertanyaan tidak didukung: " + question.type + ".");
  }

  function formatAnswer(question, value) {
    if (!hasAnswer(question, value)) return "Belum dijawab";
    if (question.type === "toggle") return value ? (question.settings.label || "Ya") : "Tidak";
    if (question.type === "checkbox") {
      return question.settings.options.filter(option => value.includes(option)).join(", ");
    }
    if (question.type === "matrix") {
      return question.settings.rows.map(row => row + ": " + (value[row] || "Belum dijawab")).join("\n");
    }
    if (question.type === "ranking") {
      return value.map((rank, index) => rank + ". " + question.settings.options[index]).join("\n");
    }
    if (question.type === "datetimeupload") {
      const parts = [];
      if (hasText(value.date)) parts.push("Tanggal: " + dateToDisplay(value.date));
      if (hasText(value.time)) parts.push("Waktu: " + value.time);
      if (hasText(value.file)) parts.push("Nama berkas: " + value.file + " (berkas tidak diunggah)");
      return parts.join("\n") || "Belum dijawab";
    }
    if (question.type === "stars") return value + " dari " + question.settings.count + " bintang";
    return String(value);
  }

  /**
   * Mount a survey. For legacy configs, options.legacySurveyId scopes generated stable IDs,
   * and options.legacyQuestionIds maps legacy keys to persistent question IDs.
   */
  function mount(root, config, options) {
    const settings = options || {};
    if (!root || typeof root.replaceChildren !== "function" || !root.ownerDocument) {
      throw makeError("root harus berupa elemen DOM yang mendukung replaceChildren().");
    }
    if (settings.onSubmit !== undefined && typeof settings.onSubmit !== "function") {
      throw makeError("options.onSubmit harus berupa fungsi.");
    }
    if (settings.disableFileUploads !== undefined && typeof settings.disableFileUploads !== "boolean") {
      throw makeError("options.disableFileUploads harus berupa boolean.");
    }
    const adapted = adaptConfig(config, settings);
    if (settings.disableFileUploads) {
      adapted.questions.forEach(question => {
        if (question.type === "datetimeupload") question.settings.allowUpload = false;
      });
    }
    const respondentExperience = adapted.respondentExperience;
    if (mountedRoots.has(root)) mountedRoots.get(root).destroy();
    const doc = root.ownerDocument;
    const style = makeElement(doc, "style");
    style.dataset.surveiRendererStyles = "";
    style.textContent = STYLE;
    const app = makeElement(doc, "main", "srr-survey");
    const answers = Object.create(null);
    adapted.questions.forEach(question => { answers[question.questionId] = emptyAnswer(question); });

    let screen = respondentExperience.opening.enabled ? "intro" : "questions";
    let consentChecked = false;
    let followUpConsentChecked = false;
    let followUpPhone = "";
    let reviewAttempted = false;
    let editingFromReview = false;
    let submitPending = false;
    let submitError = "";
    let destroyed = false;

    function currentAnswer(question) {
      return Object.prototype.hasOwnProperty.call(answers, question.questionId)
        ? answers[question.questionId]
        : emptyAnswer(question);
    }

    function validateAll() {
      const result = validateAnswers(config, getAnswerPayload(), settings);
      if (!respondentExperience.opening.enabled && !consentChecked) {
        result.errors.push({
          questionId: SURVEY_CONSENT_ERROR_KEY,
          code: "survey_consent_required",
          message: "Mohon setujui pernyataan partisipasi sebelum mengirim jawaban."
        });
        result.valid = false;
      }
      const results = result.results;
      const errors = result.errors;
      return { valid: errors.length === 0, errors, results };
    }

    function getAnswerPayload() {
      const result = cloneJson(answers);
      if (respondentExperience.whatsappFollowUp.enabled) {
        result[FOLLOW_UP_ANSWER_KEY] = {
          whatsappFollowUp: {
            consented: followUpConsentChecked,
            phone: followUpConsentChecked ? followUpPhone.trim() : ""
          }
        };
      }
      return result;
    }

    function updateStarSelection(article, index) {
      let selectedScore = 0;
      article.querySelectorAll('input[name="answer-' + index + '"]').forEach(input => {
        if (input.checked) selectedScore = Number(input.value);
      });
      article.querySelectorAll(".srr-choice").forEach(label => {
        label.dataset.selected = String(Number(label.dataset.starScore) <= selectedScore);
      });
    }

    function getProgress() {
      let answeredCount = 0;
      let requiredSatisfiedCount = 0;
      const requiredTotal = adapted.questions.filter(question => question.required).length;
      adapted.questions.forEach(question => {
        const value = currentAnswer(question);
        if (hasAnswer(question, value)) answeredCount += 1;
        const result = validateQuestion(question, value);
        if (question.required && result.valid) requiredSatisfiedCount += 1;
      });
      return {
        answeredCount,
        requiredSatisfiedCount,
        requiredTotal,
        completionPercent: requiredTotal
          ? Math.round(requiredSatisfiedCount / requiredTotal * 100)
          : 100
      };
    }

    function updateProgressDisplay() {
      const progress = getProgress();
      const answered = app.querySelector("[data-progress-answered]");
      const required = app.querySelector("[data-progress-required]");
      const meter = app.querySelector("[data-progress-meter]");
      const percent = app.querySelector("[data-progress-percent]");
      if (answered) answered.textContent = progress.answeredCount + " dari " + adapted.questions.length + " pertanyaan terjawab";
      if (required) required.textContent = progress.requiredSatisfiedCount + " dari " + progress.requiredTotal + " pertanyaan wajib terpenuhi";
      if (meter) meter.value = progress.completionPercent;
      if (percent) percent.textContent = progress.completionPercent + "%";
    }

    function renderIntro() {
      const section = makeElement(doc, "section", "srr-card");
      section.appendChild(makeElement(doc, "p", "srr-muted", adapted.organizer.name || ""));
      section.appendChild(makeElement(doc, "h1", "", adapted.survey.title || "Survei"));
      if (adapted.survey.description) section.appendChild(makeElement(doc, "p", "srr-muted", adapted.survey.description));
      if (respondentExperience.opening.purpose) {
        section.appendChild(makeElement(doc, "p", "srr-intro-detail",
          "Tujuan survei: " + respondentExperience.opening.purpose));
      }
      if (respondentExperience.opening.estimatedMinutes) {
        section.appendChild(makeElement(doc, "p", "srr-intro-detail",
          "Estimasi waktu pengisian: " + respondentExperience.opening.estimatedMinutes + " menit."));
      }
      if (adapted.survey.surveyInfo) section.appendChild(makeElement(doc, "p", "", adapted.survey.surveyInfo));
      if (respondentExperience.opening.privacy) {
        section.appendChild(makeElement(doc, "p", "srr-intro-detail",
          "Privasi dan penggunaan data: " + respondentExperience.opening.privacy));
      }
      if (adapted.survey.criteria && adapted.survey.criteria.length) {
        section.appendChild(makeElement(doc, "h2", "", "Kriteria responden"));
        const list = doc.createElement("ul");
        adapted.survey.criteria.forEach(item => list.appendChild(makeElement(doc, "li", "", String(item))));
        section.appendChild(list);
      }

      const consent = makeElement(doc, "label", "srr-consent");
      const input = doc.createElement("input");
      input.type = "checkbox";
      input.checked = consentChecked;
      input.dataset.action = "consent";
      consent.appendChild(input);
      consent.appendChild(makeElement(doc, "span", "", adapted.survey.consent || "Saya bersedia berpartisipasi."));
      section.appendChild(consent);

      const actions = makeElement(doc, "div", "srr-actions");
      const begin = makeButton(doc, "Mulai mengisi kuesioner", "begin");
      begin.disabled = !consentChecked;
      actions.appendChild(begin);
      section.appendChild(actions);
      app.replaceChildren(section);
    }

    function renderSurveyConsent(section) {
      const consent = makeElement(doc, "label", "srr-consent");
      const input = doc.createElement("input");
      input.type = "checkbox";
      input.checked = consentChecked;
      input.dataset.action = "survey-consent";
      consent.appendChild(input);
      consent.appendChild(makeElement(doc, "span", "",
        adapted.survey.consent || "Saya bersedia berpartisipasi."));
      section.appendChild(consent);
      const error = makeElement(doc, "p", "srr-error");
      error.dataset.surveyConsentError = "";
      error.setAttribute("aria-live", "polite");
      section.appendChild(error);
    }

    function renderWhatsAppFollowUp(section) {
      const followUp = respondentExperience.whatsappFollowUp;
      if (!followUp.enabled) return;
      const card = makeElement(doc, "section", "srr-follow-up");
      card.appendChild(makeElement(doc, "h2", "", "Tindak lanjut melalui WhatsApp (opsional)"));
      if (followUp.purpose) card.appendChild(makeElement(doc, "p", "srr-muted", followUp.purpose));
      if (followUp.message) {
        card.appendChild(makeElement(doc, "p", "srr-muted",
          "Pesan yang direncanakan (belum dikirim otomatis): " + followUp.message));
      }
      const consent = makeElement(doc, "label", "srr-consent");
      const checkbox = doc.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = followUpConsentChecked;
      checkbox.dataset.action = "follow-up-consent";
      consent.appendChild(checkbox);
      consent.appendChild(makeElement(doc, "span", "",
        followUp.consentText || DEFAULT_RESPONDENT_EXPERIENCE.whatsappFollowUp.consentText));
      card.appendChild(consent);

      const phoneField = makeElement(doc, "label", "srr-field srr-follow-up__phone");
      phoneField.hidden = !followUpConsentChecked;
      phoneField.appendChild(makeElement(doc, "span", "",
        followUp.phoneRequired ? "Nomor WhatsApp (wajib setelah menyetujui)" : "Nomor WhatsApp (opsional)"));
      const phone = doc.createElement("input");
      phone.type = "tel";
      phone.className = "srr-control";
      phone.name = "follow-up-phone";
      phone.autocomplete = "tel";
      phone.inputMode = "tel";
      phone.maxLength = 32;
      phone.value = followUpPhone;
      phone.dataset.action = "follow-up-phone";
      phone.setAttribute("aria-label", "Nomor WhatsApp");
      phoneField.appendChild(phone);
      card.appendChild(phoneField);
      const error = makeElement(doc, "p", "srr-error");
      error.dataset.followUpError = "";
      error.setAttribute("aria-live", "polite");
      card.appendChild(error);
      section.appendChild(card);
    }

    function renderQuestionScreen() {
      const section = makeElement(doc, "section", "srr-card");
      section.appendChild(makeElement(doc, "p", "srr-muted", "Pengisian kuesioner"));
      section.appendChild(makeElement(doc, "h1", "", adapted.survey.title || "Pertanyaan survei"));
      if (!respondentExperience.opening.enabled && adapted.survey.description) {
        section.appendChild(makeElement(doc, "p", "srr-muted", adapted.survey.description));
      }
      if (!respondentExperience.opening.enabled) renderSurveyConsent(section);

      const progress = getProgress();
      const progressHead = makeElement(doc, "div", "srr-progress-head");
      progressHead.appendChild(makeElement(doc, "span", "", progress.answeredCount + " dari " + adapted.questions.length + " pertanyaan terjawab"));
      progressHead.lastChild.dataset.progressAnswered = "";
      progressHead.appendChild(makeElement(doc, "span", "", progress.completionPercent + "%"));
      progressHead.lastChild.dataset.progressPercent = "";
      section.appendChild(progressHead);

      const requiredLabel = makeElement(doc, "p", "srr-help", progress.requiredSatisfiedCount + " dari " + progress.requiredTotal + " pertanyaan wajib terpenuhi");
      requiredLabel.dataset.progressRequired = "";
      section.appendChild(requiredLabel);
      const meter = doc.createElement("progress");
      meter.className = "srr-progress";
      meter.max = 100;
      meter.value = progress.completionPercent;
      meter.setAttribute("aria-label", "Penyelesaian pertanyaan wajib");
      meter.dataset.progressMeter = "";
      section.appendChild(meter);

      const list = makeElement(doc, "div", "srr-question-list");
      adapted.questions.forEach((question, index) => {
        const article = makeElement(doc, "article", "srr-question");
        article.dataset.questionIndex = String(index);
        if (question.part) article.appendChild(makeElement(doc, "p", "srr-part", question.part));
        const heading = makeElement(doc, "h3", "", (index + 1) + ". " + question.title);
        if (question.required) {
          const requiredMark = makeElement(doc, "span", "srr-required", " *");
          requiredMark.setAttribute("aria-label", "wajib");
          heading.appendChild(requiredMark);
        }
        article.appendChild(heading);
        if (question.description) article.appendChild(makeElement(doc, "p", "srr-description", question.description));
        article.appendChild(renderQuestionControl(doc, question, index, currentAnswer(question)));
        const error = makeElement(doc, "p", "srr-error");
        error.dataset.questionError = String(index);
        error.setAttribute("aria-live", "polite");
        article.appendChild(error);
        list.appendChild(article);
      });
      section.appendChild(list);
      renderWhatsAppFollowUp(section);

      const formError = makeElement(doc, "p", "srr-error");
      formError.dataset.formError = "";
      formError.setAttribute("role", "alert");
      section.appendChild(formError);
      const actions = makeElement(doc, "div", "srr-actions");
      actions.appendChild(makeButton(doc, "Periksa jawaban", "review"));
      if (editingFromReview) actions.appendChild(makeButton(doc, "Kembali ke review", "back-review", true));
      section.appendChild(actions);
      app.replaceChildren(section);
      if (reviewAttempted) updateValidationMessages(validateAll());
    }

    function renderReview() {
      const section = makeElement(doc, "section", "srr-card");
      section.appendChild(makeElement(doc, "p", "srr-muted", "Tahap akhir"));
      section.appendChild(makeElement(doc, "h1", "", "Periksa jawaban Anda"));
      section.appendChild(makeElement(
        doc,
        "p",
        "srr-muted",
        settings.onSubmit
          ? "Periksa ringkasan berikut sebelum mengirim jawaban."
          : "Periksa ringkasan berikut. Anda dapat mengubah jawaban sebelum submit simulasi."
      ));
      adapted.questions.forEach((question, index) => {
        const item = makeElement(doc, "article", "srr-review-item");
        item.appendChild(makeElement(doc, "strong", "", (index + 1) + ". " + question.title));
        item.appendChild(makeElement(doc, "p", "", formatAnswer(question, currentAnswer(question))));
        const edit = makeButton(doc, "Ubah jawaban", "edit", true);
        edit.dataset.questionIndex = String(index);
        item.appendChild(edit);
        section.appendChild(item);
      });
      if (respondentExperience.whatsappFollowUp.enabled) {
        const submittedAnswers = getAnswerPayload();
        const followUp = isRecord(submittedAnswers[FOLLOW_UP_ANSWER_KEY])
          ? submittedAnswers[FOLLOW_UP_ANSWER_KEY].whatsappFollowUp
          : null;
        const summary = followUp?.consented
          ? "Menyetujui tindak lanjut WhatsApp" +
            (followUp.phone ? ` · ${followUp.phone}` : " · nomor tidak diberikan")
          : "Tidak menyetujui tindak lanjut WhatsApp";
        section.appendChild(makeElement(doc, "p", "srr-muted", summary));
      }
      const actions = makeElement(doc, "div", "srr-actions");
      actions.appendChild(makeButton(doc, "Kembali ke pertanyaan", "edit-all", true));
      const submit = makeButton(
        doc,
        submitPending ? "Mengirim jawaban…" : settings.onSubmit ? "Kirim jawaban" : "Kirim jawaban (simulasi)",
        "submit"
      );
      submit.disabled = submitPending;
      actions.appendChild(submit);
      section.appendChild(actions);
      const status = makeElement(
        doc,
        "p",
        submitError ? "srr-error" : "srr-help",
        submitError || (settings.onSubmit
          ? "Jawaban akan dikirim dengan aman untuk disimpan."
          : "Simulasi lokal: jawaban tidak dikirim ke server dan tidak disimpan.")
      );
      status.setAttribute("role", submitError ? "alert" : "status");
      section.appendChild(status);
      app.replaceChildren(section);
    }

    function renderThanks() {
      const section = makeElement(doc, "section", "srr-card");
      section.appendChild(makeElement(doc, "p", "srr-success-mark", "✓"));
      if (settings.onSubmit) {
        const thankYou = respondentExperience.thankYou;
        section.appendChild(makeElement(doc, "h1", "",
          thankYou.enabled
            ? thankYou.title || DEFAULT_RESPONDENT_EXPERIENCE.thankYou.title
            : "Jawaban berhasil diterima"));
        section.appendChild(makeElement(doc, "p", "",
          thankYou.enabled
            ? thankYou.message || "Jawaban Anda berhasil kami terima."
            : "Jawaban Anda berhasil kami terima."));
      } else {
        section.appendChild(makeElement(doc, "h1", "", "Terima kasih!"));
        section.appendChild(makeElement(doc, "p", "",
          "Simulasi selesai. Jawaban tidak dikirim ke server dan tidak disimpan."));
      }
      const actions = makeElement(doc, "div", "srr-actions");
      if (!settings.onSubmit) actions.appendChild(makeButton(doc, "Mulai ulang", "restart", true));
      const websiteUrl = settings.onSubmit
        ? safeWebsiteUrl(respondentExperience.thankYou.websiteUrl)
        : "";
      if (settings.onSubmit && respondentExperience.thankYou.enabled && websiteUrl) {
        const link = makeElement(doc, "a", "srr-button",
          respondentExperience.thankYou.websiteButtonLabel || "Kembali ke website");
        link.href = websiteUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        actions.appendChild(link);
      }
      if (actions.children.length) section.appendChild(actions);
      app.replaceChildren(section);
    }

    function renderSubmitUncertain() {
      const section = makeElement(doc, "section", "srr-card");
      section.appendChild(makeElement(doc, "p", "srr-success-mark", "…"));
      section.appendChild(makeElement(doc, "h1", "", "Status pengiriman belum dapat dipastikan"));
      section.appendChild(makeElement(doc, "p", "",
        "Koneksi terputus saat mengirim jawaban. Kami belum dapat memastikan apakah jawaban sudah tersimpan."));
      section.appendChild(makeElement(doc, "p", "srr-notice",
        "Untuk mencegah jawaban ganda, jangan kirim ulang survei ini. Silakan hubungi penyelenggara untuk memastikan statusnya."));
      app.replaceChildren(section);
    }

    function render() {
      if (destroyed) return;
      if (screen === "intro") renderIntro();
      else if (screen === "questions") renderQuestionScreen();
      else if (screen === "review") renderReview();
      else if (screen === "uncertain") renderSubmitUncertain();
      else renderThanks();
    }

    function readQuestionAnswer(question, index, article) {
      const name = "answer-" + index;
      if (["yesno", "radio", "scale", "stars", "choice_ae"].includes(question.type)) {
        return article.querySelector('input[name="' + name + '"]:checked')?.value || "";
      }
      if (question.type === "checkbox") {
        return Array.from(article.querySelectorAll('input[name="' + name + '"]:checked')).map(input => input.value);
      }
      if (question.type === "select" || question.type === "input") {
        return article.querySelector('[name="' + name + '"]')?.value || "";
      }
      if (question.type === "toggle") {
        const selected = article.querySelector('input[name="' + name + '"]:checked');
        return selected ? selected.value === "true" : null;
      }
      if (question.type === "matrix") {
        const result = {};
        question.settings.rows.forEach((row, rowIndex) => {
          result[row] = article.querySelector('input[name="matrix-' + index + "-" + rowIndex + '"]:checked')?.value || "";
        });
        return result;
      }
      if (question.type === "ranking") {
        return question.settings.options.map((_, optionIndex) =>
          article.querySelector('[name="ranking-' + index + "-" + optionIndex + '"]')?.value || ""
        );
      }
      if (question.type === "datetimeupload") {
        const previous = currentAnswer(question);
        const fileInput = article.querySelector('[name="file-' + index + '"]');
        return {
          date: dateToISO(article.querySelector('[name="date-' + index + '"]')?.value || ""),
          time: article.querySelector('[name="time-' + index + '"]')?.value || "",
          file: fileInput?.files?.[0]?.name || previous.file || ""
        };
      }
      return emptyAnswer(question);
    }

    function updateValidationMessages(result) {
      const errorsByIndex = new Map();
      result.errors.forEach(error => {
        const index = adapted.questions.findIndex(question => question.questionId === error.questionId);
        if (index < 0) return;
        if (!errorsByIndex.has(index)) errorsByIndex.set(index, []);
        errorsByIndex.get(index).push(error);
      });
      adapted.questions.forEach((_, index) => {
        const node = app.querySelector('[data-question-error="' + index + '"]');
        if (node) node.textContent = errorsByIndex.has(index) ? messageForErrors(errorsByIndex.get(index)) : "";
      });
      const consentError = result.errors.find(error => error.questionId === SURVEY_CONSENT_ERROR_KEY);
      const consentNode = app.querySelector("[data-survey-consent-error]");
      if (consentNode) consentNode.textContent = consentError ? consentError.message : "";
      const followUpErrors = result.errors.filter(error => error.questionId === FOLLOW_UP_ANSWER_KEY);
      const followUpNode = app.querySelector("[data-follow-up-error]");
      if (followUpNode) followUpNode.textContent = messageForErrors(followUpErrors);
      const formError = app.querySelector("[data-form-error]");
      if (formError) {
        formError.textContent = result.valid
          ? ""
          : result.errors.find(error => error.code === "payload_too_large")?.message ||
            "Periksa pertanyaan yang belum lengkap atau tidak valid.";
      }
    }

    function updateQuestionFromEvent(event) {
      const target = event.target;
      if (!target || !target.dataset || target.dataset.questionIndex === undefined) return;
      const index = Number(target.dataset.questionIndex);
      const question = adapted.questions[index];
      const article = target.closest(".srr-question");
      if (!question || !article) return;
      if (question.type === "stars") updateStarSelection(article,index);
      if (question.type === "datetimeupload" && target.type === "file") {
        const file = target.files && target.files[0];
        const errorNode = article.querySelector(".srr-file-error");
        const nameNode = article.querySelector(".srr-file-name");
        if (file) {
          const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
          const isImage = file.type.indexOf("image/") === 0 || /\.(?:avif|bmp|gif|jpe?g|png|svg|webp)$/i.test(file.name);
          const message = file.size > 8 * 1024 * 1024
            ? "Ukuran file maksimal 8 MB."
            : !isPdf && !isImage
              ? "Pilih file gambar atau PDF."
              : "";
          if (errorNode) errorNode.textContent = message;
          if (message) {
            target.value = "";
            return;
          }
          if (nameNode) nameNode.textContent = file.name;
        } else if (nameNode && !currentAnswer(question).file) {
          nameNode.textContent = "Belum ada file dipilih";
          if (errorNode) errorNode.textContent = "";
        }
      }
      answers[question.questionId] = readQuestionAnswer(question, index, article);
      updateProgressDisplay();
      if (reviewAttempted) updateValidationMessages(validateAll());
    }

    function showReview() {
      reviewAttempted = true;
      const result = validateAll();
      updateValidationMessages(result);
      if (!result.valid) {
        const firstError = adapted.questions.findIndex(question =>
          result.errors.some(error => error.questionId === question.questionId)
        );
        const target = firstError >= 0
          ? app.querySelector('[data-question-index="' + firstError + '"]')
          : result.errors.some(error => error.questionId === FOLLOW_UP_ANSWER_KEY)
            ? app.querySelector(".srr-follow-up")
            : app.querySelector("[data-survey-consent-error]");
        if (target && typeof target.scrollIntoView === "function") {
          target.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        return false;
      }
      screen = "review";
      editingFromReview = false;
      render();
      return true;
    }

    function restart() {
      adapted.questions.forEach(question => { answers[question.questionId] = emptyAnswer(question); });
      screen = respondentExperience.opening.enabled ? "intro" : "questions";
      consentChecked = false;
      followUpConsentChecked = false;
      followUpPhone = "";
      reviewAttempted = false;
      editingFromReview = false;
      render();
    }

    function onClick(event) {
      const actionNode = event.target.closest("[data-action]");
      if (!actionNode || !app.contains(actionNode)) return;
      const action = actionNode.dataset.action;

      if (action === "begin") {
        if (!consentChecked) return;
        screen = "questions";
        reviewAttempted = false;
        editingFromReview = false;
        render();
      } else if (action === "review" || action === "back-review") {
        showReview();
      } else if (action === "edit" || action === "edit-all") {
        editingFromReview = true;
        reviewAttempted = true;
        screen = "questions";
        render();
        const index = action === "edit" ? Number(actionNode.dataset.questionIndex) : 0;
        const article = app.querySelector('[data-question-index="' + index + '"]');
        if (article && typeof article.scrollIntoView === "function") {
          article.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      } else if (action === "submit") {
        if (settings.onSubmit) {
          if (submitPending) return;
          submitPending = true;
          submitError = "";
          render();
          Promise.resolve()
            .then(() => settings.onSubmit(getAnswerPayload()))
            .then(() => {
              if (destroyed) return;
              submitPending = false;
              screen = "thanks";
              render();
            })
            .catch(error => {
              if (destroyed) return;
              submitPending = false;
              submitError = error && typeof error.message === "string"
                ? error.message
                : "Jawaban gagal dikirim. Silakan coba lagi.";
              screen = error?.uncertain ? "uncertain" : "review";
              render();
            });
        } else {
          screen = "thanks";
          render();
        }
      } else if (action === "restart") {
        restart();
      } else if (action === "clear-file") {
        const index = Number(actionNode.dataset.questionIndex);
        const question = adapted.questions[index];
        if (!question || question.type !== "datetimeupload") return;
        const previous = currentAnswer(question);
        answers[question.questionId] = Object.assign({}, previous, { file: "" });
        render();
      }
    }

    function onChange(event) {
      if (event.target && event.target.dataset &&
          ["consent", "survey-consent"].includes(event.target.dataset.action)) {
        consentChecked = Boolean(event.target.checked);
        const begin = app.querySelector('[data-action="begin"]');
        if (begin) begin.disabled = !consentChecked;
        if (reviewAttempted) updateValidationMessages(validateAll());
        return;
      }
      if (event.target?.dataset?.action === "follow-up-consent") {
        followUpConsentChecked = Boolean(event.target.checked);
        if (!followUpConsentChecked) followUpPhone = "";
        const phoneField = app.querySelector(".srr-follow-up__phone");
        if (phoneField) phoneField.hidden = !followUpConsentChecked;
        const phone = app.querySelector('[data-action="follow-up-phone"]');
        if (phone) phone.value = followUpPhone;
        if (reviewAttempted) updateValidationMessages(validateAll());
        return;
      }
      updateQuestionFromEvent(event);
    }

    function onInput(event) {
      if (event.target?.dataset?.action === "follow-up-phone") {
        followUpPhone = event.target.value;
        if (reviewAttempted) updateValidationMessages(validateAll());
        return;
      }
      updateQuestionFromEvent(event);
    }

    root.replaceChildren(style, app);
    app.addEventListener("click", onClick);
    app.addEventListener("input", onInput);
    app.addEventListener("change", onChange);

    const handle = {
      getAnswers() {
        return getAnswerPayload();
      },
      getProgress,
      validate() {
        return cloneJson(validateAll());
      },
      restart,
      getScreen() {
        return screen;
      },
      destroy() {
        if (destroyed) return;
        destroyed = true;
        app.removeEventListener("click", onClick);
        app.removeEventListener("input", onInput);
        app.removeEventListener("change", onChange);
        if (mountedRoots.get(root) === handle) {
          root.replaceChildren();
          mountedRoots.delete(root);
        }
      }
    };
    mountedRoots.set(root, handle);
    render();
    return handle;
  }

  return {
    mount,
    validate(config, options) {
      adaptConfig(config, options || {});
      return true;
    },
    validateAnswers
  };
});
