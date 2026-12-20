import {
  DEMO_DATASET_STATUS,
  DEMO_DATA_SOURCE,
  demoPresentationMetadata,
  getRelevantProfiles,
  validateDemoDataset
} from "./demo-dataset.js";
import { createDemoReportDocument } from "./demo-report-engine.js";

/**
 * @typedef {Object} DemoScenarioDefinition
 * @property {string} scenarioId
 * @property {string} key
 * @property {string} name
 * @property {string} description
 * @property {string} relevanceTag
 * @property {string} masterCode
 * @property {string} masterId
 * @property {string} snapshotVersionId
 * @property {number} snapshotVersionNumber
 * @property {"academic"|"business"|"organization"} masterCategory
 * @property {"published"|"draft"} observedMasterStatus
 */

export const AI_INTERPRETATION_TODO =
  "AI interpretation is not implemented. Any future interpretation must only explain computed statistics and must not change them.";

export const DEMO_SCENARIO_CATALOG = Object.freeze({
  akademik: Object.freeze({
    scenarioId: "demo-akademik-m10-aka-01-v1",
    key: "akademik",
    name: "Pengalaman Pembelajaran Mahasiswa",
    description: "Contoh evaluasi pengalaman belajar mahasiswa pada semester berjalan.",
    relevanceTag: "akademik",
    masterCode: "M10-AKA-01",
    masterId: "0f274beb-9e0c-5934-acbc-e3fb6400a12e",
    snapshotVersionId: "645ddafc-8cbb-5558-b1f8-4b714a5315c1",
    snapshotVersionNumber: 1,
    masterCategory: "academic",
    observedMasterStatus: "published"
  }),
  bisnis: Object.freeze({
    scenarioId: "demo-bisnis-m10-bis-03-v1",
    key: "bisnis",
    name: "Kepuasan Pelanggan dan Kualitas Layanan",
    description: "Contoh pengalaman pelanggan terhadap produk, layanan, nilai, dan niat menggunakan kembali.",
    relevanceTag: "bisnis",
    masterCode: "M10-BIS-03",
    masterId: "3015254a-1b18-5fe6-86b1-3209b528fd7e",
    snapshotVersionId: "82eba357-085a-5c07-b747-5c17e01409e7",
    snapshotVersionNumber: 1,
    masterCategory: "business",
    observedMasterStatus: "published"
  }),
  organisasi: Object.freeze({
    scenarioId: "demo-organisasi-m10-org-08-v1",
    key: "organisasi",
    name: "Kebutuhan dan Kepuasan Anggota Organisasi",
    description: "Contoh pemetaan manfaat keanggotaan, layanan, partisipasi, dan prioritas organisasi.",
    relevanceTag: "organisasi",
    masterCode: "M10-ORG-08",
    masterId: "b1f5f840-c9f5-5879-9e51-b51434e9e69a",
    snapshotVersionId: "c42529e4-3628-5972-ba64-36220a06781b",
    snapshotVersionNumber: 1,
    masterCategory: "organization",
    observedMasterStatus: "published"
  }),
  pariwisata: Object.freeze({
    scenarioId: "demo-pariwisata-m10-par-10-v1",
    key: "pariwisata",
    name: "Pengalaman dan Kepuasan Wisatawan",
    description: "Contoh evaluasi akses, fasilitas, layanan, nilai pengalaman, dan minat berkunjung kembali.",
    relevanceTag: "pariwisata",
    masterCode: "M10-PAR-10",
    masterId: "39f6c2cc-53da-53cc-a251-ae2891372d2a",
    snapshotVersionId: "a2b8a2f1-4552-5ea1-b940-34fd95621e1e",
    snapshotVersionNumber: 1,
    masterCategory: "business",
    observedMasterStatus: "published"
  }),
  umkm: Object.freeze({
    scenarioId: "demo-umkm-m03-biz-05-v1",
    key: "umkm",
    name: "Asesmen Kesiapan dan Kebutuhan Pengembangan UMKM",
    description: "Contoh pemetaan kapasitas usaha dan kebutuhan pengembangan pemilik/pengelola UMKM.",
    relevanceTag: "umkm",
    masterCode: "M03-BIZ-05",
    masterId: "e36f934b-bb1e-4844-a8dd-e57a0f4d68cf",
    snapshotVersionId: "ca83b572-64bb-4841-8b80-31a91affb01d",
    snapshotVersionNumber: 1,
    masterCategory: "business",
    observedMasterStatus: "draft"
  })
});

const SUPPORTED_QUESTION_TYPES = new Set([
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
  "datetimeupload",
  "textarea"
]);

const OPTION_TYPES = new Set(["yesno", "radio", "checkbox", "scale", "choice_ae", "select"]);
const CROSS_TAB_PROFILE_FIELDS = new Set([
  "jenis_kelamin",
  "kelompok_usia",
  "pendidikan_terakhir",
  "pekerjaan",
  "karakter_wilayah",
  "status_pemilik_usaha",
  "sektor_usaha_simulasi"
]);
const PROFILE_DISTRIBUTION_FIELDS = Object.freeze([
  Object.freeze({ field: "jenis_kelamin", label: "Jenis kelamin simulasi" }),
  Object.freeze({ field: "kelompok_usia", label: "Kelompok usia" }),
  Object.freeze({ field: "pendidikan_terakhir", label: "Pendidikan terakhir" }),
  Object.freeze({ field: "pekerjaan", label: "Pekerjaan" })
]);

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function uniqueStrings(value) {
  return Array.isArray(value) &&
    value.length > 0 &&
    value.every(item => typeof item === "string" && item.trim()) &&
    new Set(value).size === value.length;
}

function questionSettings(question) {
  return question.typeSettings?.[question.type];
}

function snapshotProblem(config) {
  if (!isRecord(config) || config.schemaVersion !== 2) {
    return "Snapshot config Master tidak tersedia atau bukan schema v2.";
  }
  if (!Array.isArray(config.questions) || config.questions.length === 0) {
    return "Snapshot Master tidak memiliki pertanyaan.";
  }

  const questionIds = new Set();
  for (const [index, question] of config.questions.entries()) {
    if (!isRecord(question) || typeof question.questionId !== "string" ||
        !question.questionId.trim() || questionIds.has(question.questionId)) {
      return `Pertanyaan ${index + 1} tidak memiliki questionId unik.`;
    }
    questionIds.add(question.questionId);
    if (typeof question.title !== "string" || !question.title.trim() ||
        typeof question.required !== "boolean") {
      return `Struktur pertanyaan ${question.questionId} tidak lengkap.`;
    }
    if (!SUPPORTED_QUESTION_TYPES.has(question.type)) {
      return `Tipe pertanyaan ${String(question.type)} belum didukung adapter demo.`;
    }

    const settings = questionSettings(question);
    if (!isRecord(settings)) return `Setelan ${question.type} pada ${question.questionId} tidak tersedia.`;
    if (OPTION_TYPES.has(question.type) && !uniqueStrings(settings.options)) {
      return `Daftar opsi ${question.questionId} tidak valid.`;
    }
    if (question.type === "stars" &&
        (!Number.isInteger(settings.count) || settings.count < 1 || settings.count > 10)) {
      return `Jumlah bintang ${question.questionId} tidak valid.`;
    }
    if (question.type === "toggle" && typeof settings.label !== "string") {
      return `Label toggle ${question.questionId} tidak valid.`;
    }
    if (question.type === "matrix" &&
        (!uniqueStrings(settings.rows) || !uniqueStrings(settings.cols))) {
      return `Baris atau kolom matriks ${question.questionId} tidak valid.`;
    }
    if (question.type === "ranking" && !uniqueStrings(settings.options)) {
      return `Daftar ranking ${question.questionId} tidak valid.`;
    }
    if (question.type === "input" && !["text", "number"].includes(settings.inputType)) {
      return `Tipe input ${question.questionId} tidak didukung.`;
    }
    if (question.type === "input" && settings.inputType === "number" &&
        settings.min !== "" && settings.max !== "" &&
        Number(settings.min) > Number(settings.max)) {
      return `Batas input numerik ${question.questionId} tidak valid.`;
    }
    if (question.type === "textarea" && settings.placeholder !== undefined &&
        typeof settings.placeholder !== "string") {
      return `Placeholder textarea ${question.questionId} tidak valid.`;
    }
    if (question.type === "datetimeupload" &&
        (typeof settings.includeDate !== "boolean" ||
         typeof settings.includeTime !== "boolean" ||
         typeof settings.allowUpload !== "boolean" ||
         !settings.includeDate && !settings.includeTime && !settings.allowUpload)) {
      return `Setelan tanggal/waktu ${question.questionId} tidak valid.`;
    }
    if (question.type === "datetimeupload" && question.required &&
        !settings.includeDate && !settings.includeTime) {
      return `Pertanyaan ${question.questionId} mewajibkan upload; jawaban file sintetis tidak dibuat.`;
    }
  }
  return "";
}

function scenarioProfiles(dataset, definition) {
  return getRelevantProfiles(dataset, definition.key).filter(profile => {
    if (definition.key === "akademik") return profile.pekerjaan === "Pelajar/Mahasiswa";
    if (definition.key === "umkm") return profile.status_pemilik_usaha === "Ya";
    return true;
  });
}

function hashNumber(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seedFor(scenario, profile, question, suffix = "") {
  return `${scenario.scenario_id}|${scenario.master_snapshot.version_id}|${profile.respondent_id}|${question.questionId}|${suffix}`;
}

function normalize(value) {
  return String(value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function contextualOption(options, question, profile) {
  const title = normalize(question.title);
  if (title.includes("pendidikan") || title.includes("jenjang")) {
    const education = normalize(profile.pendidikan_terakhir);
    const match = options.find(option => {
      const normalizedOption = normalize(option);
      if (education.includes("diploma")) return normalizedOption.includes("diploma");
      if (education.includes("s1")) return normalizedOption.includes("sarjana") || normalizedOption.includes("s1");
      if (education.includes("s2")) return normalizedOption.includes("magister") || normalizedOption.includes("s2");
      if (education.includes("s3")) return normalizedOption.includes("doktor") || normalizedOption.includes("s3");
      return education && normalizedOption === education;
    });
    if (match) return match;
  }

  if (title.includes("kategori") || title.includes("jenis") || title.includes("sektor")) {
    const sector = normalize(profile.sektor_usaha_simulasi);
    if (sector && sector !== "tidak relevan") {
      const match = options.find(option => {
        const normalizedOption = normalize(option);
        return normalizedOption.includes(sector) ||
          sector.includes(normalizedOption.replace(/\/.*/, "")) ||
          sector.includes("kerajinan") && normalizedOption.includes("fashion");
      });
      if (match) return match;
    }
  }

  if (title.includes("peran") || title.includes("posisi")) {
    const match = options.find(option => /pemilik|pengelola|penanggung jawab/i.test(option));
    if (profile.status_pemilik_usaha === "Ya" && match) return match;
  }
  return "";
}

function positiveOption(options, seed) {
  const positive = options.filter(option =>
    /\b(ya|pernah|setuju|bersedia|mengikuti|aktif|baik|puas|jelas|mudah|berminat|bermanfaat)\b/i.test(option)
  );
  const available = positive.length ? positive : options;
  return available[hashNumber(seed) % available.length];
}

function textAnswer(scenarioKey, profile, question, seed) {
  const title = normalize(question.title);
  const sector = profile.sektor_usaha_simulasi && profile.sektor_usaha_simulasi !== "Tidak relevan"
    ? ` untuk usaha ${profile.sektor_usaha_simulasi.toLowerCase()}`
    : "";
  const suggestions = {
    akademik: {
      support: ["Contoh simulasi: dukungan ringkasan materi dan umpan balik terjadwal."],
      improvement: [
        "Contoh simulasi: sediakan ringkasan materi dan umpan balik yang terjadwal.",
        "Contoh simulasi: perjelas capaian pembelajaran dan tambah kesempatan diskusi."
      ]
    },
    bisnis: {
      support: ["Contoh simulasi: informasi produk dan layanan purnajual yang lebih mudah diakses."],
      improvement: [
        "Contoh simulasi: tingkatkan konsistensi kualitas dan kecepatan layanan.",
        "Contoh simulasi: sederhanakan akses informasi produk dan layanan purnajual."
      ]
    },
    organisasi: {
      support: ["Contoh simulasi: kanal informasi dan layanan anggota yang mudah diakses."],
      improvement: [
        "Contoh simulasi: perjelas jadwal kegiatan dan tindak lanjut masukan anggota.",
        "Contoh simulasi: sediakan kanal informasi dan layanan anggota yang mudah diakses."
      ]
    },
    pariwisata: {
      support: ["Contoh simulasi: petunjuk akses dan informasi pengunjung yang lebih jelas."],
      improvement: [
        "Contoh simulasi: perjelas petunjuk akses dan jaga kebersihan fasilitas.",
        "Contoh simulasi: tingkatkan kejelasan informasi dan kesiapan petugas."
      ]
    },
    umkm: {
      support: [
        `Contoh simulasi: sediakan pendampingan pencatatan transaksi${sector}.`,
        `Contoh simulasi: dukung pemasaran digital dan pengembangan produk${sector}.`
      ],
      improvement: [
        `Contoh simulasi: tingkatkan pencatatan biaya dan harga jual${sector}.`,
        `Contoh simulasi: sesuaikan pemasaran produk dengan kanal yang relevan${sector}.`
      ]
    }
  };
  const intent = /dukungan|pendampingan|dibutuhkan/.test(title) ? "support" : "improvement";
  const choices = suggestions[scenarioKey][intent];
  return choices[hashNumber(seed) % choices.length];
}

function answerForQuestion(scenario, profile, question) {
  const settings = questionSettings(question);
  const seed = seedFor(scenario, profile, question);
  const options = settings.options || [];
  const contextual = contextualOption(options, question, profile);

  if (OPTION_TYPES.has(question.type)) {
    if (contextual) return contextual;
    if (question.type === "yesno") return positiveOption(options, seed);
    if (question.type === "checkbox") {
      const count = 1 + hashNumber(seed) % Math.min(3, options.length);
      const start = hashNumber(`${seed}|start`) % options.length;
      return Array.from({ length: count }, (_, index) => options[(start + index) % options.length]);
    }
    return options[hashNumber(seed) % options.length];
  }

  if (question.type === "stars") {
    const lowerBound = Math.min(3, settings.count);
    return String(lowerBound + hashNumber(seed) % (settings.count - lowerBound + 1));
  }
  if (question.type === "toggle") return hashNumber(seed) % 4 !== 0;
  if (question.type === "matrix") {
    return Object.fromEntries(settings.rows.map((row, index) => [
      row,
      settings.cols[hashNumber(`${seed}|${index}`) % settings.cols.length]
    ]));
  }
  if (question.type === "ranking") {
    const order = settings.options
      .map((_, index) => ({ index, rank: hashNumber(`${seed}|${index}`) }))
      .sort((left, right) => left.rank - right.rank);
    const ranks = new Array(settings.options.length);
    order.forEach((entry, index) => { ranks[entry.index] = String(index + 1); });
    return ranks;
  }
  if (question.type === "input" && settings.inputType === "number") {
    const min = settings.min === "" || settings.min === undefined ? NaN : Number(settings.min);
    const max = settings.max === "" || settings.max === undefined ? NaN : Number(settings.max);
    const low = Number.isFinite(min) ? min : 1;
    const high = Number.isFinite(max) ? max : low + 9;
    const range = Math.max(0, Math.floor(high - low));
    return String(low + hashNumber(seed) % (range + 1));
  }
  if (question.type === "datetimeupload") {
    return {
      date: settings.includeDate ? settings.dateMin || "2025-01-01" : "",
      time: settings.includeTime ? "09:00" : "",
      file: ""
    };
  }
  return textAnswer(scenario.scenario_key, profile, question, seed);
}

function validateAnswer(question, answer) {
  const settings = questionSettings(question);
  if (OPTION_TYPES.has(question.type)) {
    if (question.type === "checkbox") {
      return Array.isArray(answer) &&
        answer.length > 0 &&
        answer.every(value => settings.options.includes(value)) &&
        new Set(answer).size === answer.length;
    }
    return typeof answer === "string" && settings.options.includes(answer);
  }
  if (question.type === "stars") {
    const value = Number(answer);
    return Number.isInteger(value) && value >= 1 && value <= settings.count;
  }
  if (question.type === "toggle") return typeof answer === "boolean";
  if (question.type === "matrix") {
    return isRecord(answer) &&
      settings.rows.every(row => settings.cols.includes(answer[row]));
  }
  if (question.type === "ranking") {
    const ranks = settings.options.map((_, index) => answer?.[index]);
    return Array.isArray(answer) && answer.length === settings.options.length &&
      ranks.every(rank => typeof rank === "string") &&
      new Set(ranks).size === ranks.length &&
      ranks.every(rank => Number(rank) >= 1 && Number(rank) <= ranks.length);
  }
  if (question.type === "datetimeupload") {
    return isRecord(answer) &&
      (!settings.includeDate || Boolean(answer.date)) &&
      (!settings.includeTime || Boolean(answer.time));
  }
  if (question.type === "input" && settings.inputType === "number") {
    return typeof answer === "string" && answer.trim() !== "" && Number.isFinite(Number(answer));
  }
  return typeof answer === "string" && answer.trim() !== "";
}

function makeSyntheticResponses(scenario, profiles) {
  const questions = scenario.master_snapshot.snapshot.questions;
  return profiles.map(profile => {
    const answers = Object.fromEntries(questions.map(question => [
      question.questionId,
      answerForQuestion(scenario, profile, question)
    ]));
    for (const question of questions) {
      if (!validateAnswer(question, answers[question.questionId])) {
        throw new TypeError(`Jawaban simulasi untuk ${question.questionId} tidak valid.`);
      }
    }
    return {
      synthetic_response_id: `${scenario.scenario_id}:${profile.respondent_id}`,
      scenario_id: scenario.scenario_id,
      dataset_id: scenario.dataset_id,
      dataset_version: scenario.dataset_version,
      respondent_id: profile.respondent_id,
      respondent_profile: profile,
      master_template_id: scenario.master_reference.id,
      master_snapshot_version_id: scenario.master_snapshot.version_id,
      data_source: DEMO_DATA_SOURCE,
      data_status: DEMO_DATASET_STATUS,
      answers
    };
  });
}

function notReadyScenario(dataset, definition, profiles, reason) {
  return {
    scenario_id: definition.scenarioId,
    scenario_key: definition.key,
    name: definition.name,
    description: definition.description,
    readiness: "not_ready",
    readiness_reason: reason,
    data_source: DEMO_DATA_SOURCE,
    data_status: DEMO_DATASET_STATUS,
    dataset_id: dataset.dataset_id,
    dataset_version: dataset.version,
    master_reference: {
      code: definition.masterCode,
      id: definition.masterId,
      expected_version_id: definition.snapshotVersionId,
      expected_version_number: definition.snapshotVersionNumber,
      expected_category: definition.masterCategory,
      observed_status: definition.observedMasterStatus
    },
    selected_respondent_ids: profiles.map(profile => profile.respondent_id),
    synthetic_responses: [],
    analysis_output: null,
    report_output: null,
    presentation: demoPresentationMetadata()
  };
}

export function prepareDemoScenario({ dataset, scenarioKey, master, version }) {
  validateDemoDataset(dataset);
  const definition = DEMO_SCENARIO_CATALOG[scenarioKey];
  if (!definition) throw new TypeError(`Skenario demo tidak dikenal: ${scenarioKey}.`);
  const profiles = scenarioProfiles(dataset, definition);
  let reason = "";

  if (!master) {
    reason = `Master ${definition.masterCode} tidak ditemukan atau belum dimuat.`;
  } else if (master.id !== definition.masterId ||
      master.code !== definition.masterCode ||
      master.category !== definition.masterCategory ||
      !["published", "draft"].includes(master.status)) {
    reason = `Master yang dimuat tidak cocok dengan referensi ${definition.masterCode}.`;
  } else if (!version) {
    reason = `Snapshot Master ${definition.snapshotVersionId} tidak ditemukan atau belum dimuat.`;
  } else if (version.id !== definition.snapshotVersionId ||
      version.template_id !== definition.masterId ||
      version.version_number !== definition.snapshotVersionNumber) {
    reason = `Versi Master tidak cocok dengan snapshot ${definition.snapshotVersionId}.`;
  } else {
    reason = snapshotProblem(version.config);
    if (!reason && version.config.survey?.category !== definition.masterCategory) {
      reason = "Kategori config snapshot tidak sesuai dengan Master yang dipin.";
    }
  }

  if (!reason && profiles.length === 0) {
    reason = `Tidak ada profil dengan tag relevansi ${definition.relevanceTag} yang memenuhi filter skenario.`;
  }
  if (reason) return notReadyScenario(dataset, definition, profiles, reason);

  const scenario = {
    scenario_id: definition.scenarioId,
    scenario_key: definition.key,
    name: definition.name,
    description: definition.description,
    readiness: "ready",
    readiness_reason: "",
    data_source: DEMO_DATA_SOURCE,
    data_status: DEMO_DATASET_STATUS,
    dataset_id: dataset.dataset_id,
    dataset_version: dataset.version,
    master_reference: {
      code: definition.masterCode,
      id: definition.masterId,
      expected_version_id: definition.snapshotVersionId,
      expected_version_number: definition.snapshotVersionNumber,
      expected_category: definition.masterCategory,
      observed_status: master.status
    },
    master_snapshot: {
      template_id: master.id,
      version_id: version.id,
      version_number: version.version_number,
      snapshot: version.config
    },
    selected_respondent_ids: profiles.map(profile => profile.respondent_id),
    synthetic_responses: [],
    analysis_output: null,
    report_output: null,
    presentation: demoPresentationMetadata()
  };
  scenario.synthetic_responses = makeSyntheticResponses(scenario, profiles);
  return scenario;
}

function requireDemoResponses(scenario, responses) {
  if (!isRecord(scenario) ||
      scenario.readiness !== "ready" ||
      scenario.data_source !== DEMO_DATA_SOURCE ||
      scenario.data_status !== DEMO_DATASET_STATUS) {
    throw new TypeError("Analisis hanya menerima skenario demo yang siap.");
  }
  if (!Array.isArray(responses) || responses.length === 0) {
    throw new TypeError("Analisis memerlukan respons sintetis demo.");
  }
  responses.forEach(response => {
    if (response.data_source !== DEMO_DATA_SOURCE ||
        response.data_status !== DEMO_DATASET_STATUS ||
        response.scenario_id !== scenario.scenario_id ||
        response.dataset_id !== scenario.dataset_id ||
        response.master_template_id !== scenario.master_reference.id ||
        response.master_snapshot_version_id !== scenario.master_snapshot.version_id) {
      throw new TypeError("Respons bukan bagian dari skenario demo dan snapshot yang dipin.");
    }
  });
}

function frequencyDistribution(values, denominator) {
  const counts = new Map();
  values.forEach(value => counts.set(value, (counts.get(value) || 0) + 1));
  return Array.from(counts, ([value, count]) => ({
    value,
    count,
    percentage: denominator ? Number((count / denominator * 100).toFixed(2)) : 0
  })).sort((left, right) => right.count - left.count);
}

function highestDistributionItem(distribution) {
  if (!Array.isArray(distribution) || distribution.length === 0) return null;
  let highest = null;
  distribution.forEach(item => {
    if (!item || !Number.isInteger(item.count) || item.count <= 0) return;
    if (!highest || item.count > highest.count) highest = item;
  });
  return highest;
}

function formatIndonesianInteger(value) {
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(Number(value) || 0);
}

function formatIndonesianPercentage(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "0%";
  const formatted = new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: Number.isInteger(number) ? 0 : 1,
    maximumFractionDigits: 1
  }).format(number);
  return `${formatted}%`;
}

function numericValue(question, answer) {
  if (question.type === "stars") return Number(answer);
  if (question.type !== "scale" || typeof answer !== "string") return null;
  const match = answer.match(/^\s*(\d+)/);
  return match ? Number(match[1]) : null;
}

function descriptiveStatistics(values) {
  if (values.length === 0) return null;
  const sorted = [...values].sort((left, right) => left - right);
  const middle = Math.floor(sorted.length / 2);
  const median = sorted.length % 2
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2;
  return {
    count: values.length,
    mean: Number((values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(2)),
    median,
    minimum: sorted[0],
    maximum: sorted[sorted.length - 1]
  };
}

function questionStatistics(question, responses) {
  const answers = responses.map(response => response.answers[question.questionId]);
  if (question.type === "matrix") {
    const rows = questionSettings(question).rows.map(row => {
      const values = answers
        .map(answer => isRecord(answer) ? answer[row] : "")
        .filter(value => questionSettings(question).cols.includes(value));
      return {
        label: row,
        valid_response_count: values.length,
        distribution: frequencyDistribution(values, values.length)
      };
    });
    return { question_id: question.questionId, title: question.title, type: question.type, rows };
  }
  if (question.type === "checkbox") {
    const options = questionSettings(question).options;
    const selected = answers.filter(Array.isArray).filter(values =>
      values.length > 0 &&
      values.every(value => options.includes(value))
    );
    return {
      question_id: question.questionId,
      title: question.title,
      type: question.type,
      valid_response_count: selected.length,
      distribution: options.map(option => {
        const count = selected.filter(values => values.includes(option)).length;
        return {
          value: option,
          count,
          percentage: selected.length ? Number((count / selected.length * 100).toFixed(2)) : 0
        };
      })
    };
  }
  if (question.type === "input" || question.type === "textarea" ||
      question.type === "datetimeupload" || question.type === "ranking") {
    return {
      question_id: question.questionId,
      title: question.title,
      type: question.type,
      valid_response_count: answers.filter(answer =>
        answer !== null && answer !== undefined && answer !== ""
      ).length,
      distribution: []
    };
  }

  const values = answers.filter(value => value !== null && value !== undefined && value !== "");
  const numeric = values.map(value => numericValue(question, value)).filter(Number.isFinite);
  return {
    question_id: question.questionId,
    title: question.title,
    type: question.type,
    valid_response_count: values.length,
    distribution: frequencyDistribution(values, values.length),
    descriptive_statistics: numeric.length ? descriptiveStatistics(numeric) : null
  };
}

function dataDerivedRecommendations(questionResults) {
  return questionResults.flatMap(result => {
    if (!result.descriptive_statistics || !result.distribution.length) return [];
    const lowestObserved = [...result.distribution]
      .filter(item => Number.isFinite(Number(String(item.value).match(/^\s*(\d+)/)?.[1])))
      .sort((left, right) =>
        Number(String(left.value).match(/^\s*(\d+)/)[1]) -
        Number(String(right.value).match(/^\s*(\d+)/)[1])
      )[0];
    if (!lowestObserved) return [];
    return [{
      question_id: result.question_id,
      basis_value: lowestObserved.value,
      basis_count: lowestObserved.count,
      text: `Pertimbangkan evaluasi lanjutan pada item ini; skor terendah yang teramati adalah "${lowestObserved.value}" (${formatIndonesianInteger(lowestObserved.count)} dari ${formatIndonesianInteger(result.valid_response_count)} jawaban simulasi).`
    }];
  });
}

export function crossTabDemoResponses(scenario, responses, { profileField, questionId }) {
  requireDemoResponses(scenario, responses);
  if (!CROSS_TAB_PROFILE_FIELDS.has(profileField)) {
    throw new TypeError(`Variabel profil ${profileField} tidak dapat dipakai untuk tabulasi silang.`);
  }
  const question = scenario.master_snapshot.snapshot.questions.find(item => item.questionId === questionId);
  if (!question || question.type === "matrix" || question.type === "checkbox" ||
      question.type === "input" || question.type === "textarea" ||
      question.type === "datetimeupload" || question.type === "ranking") {
    throw new TypeError("Pertanyaan tidak cocok untuk tabulasi silang sederhana.");
  }

  const cells = new Map();
  const rowTotals = new Map();
  let total = 0;
  responses.forEach(response => {
    const row = response.respondent_profile?.[profileField];
    const column = response.answers[questionId];
    if (typeof row !== "string" || !row.trim() || typeof column !== "string" || !column.trim()) return;
    const key = JSON.stringify([row, column]);
    cells.set(key, (cells.get(key) || 0) + 1);
    rowTotals.set(row, (rowTotals.get(row) || 0) + 1);
    total += 1;
  });

  if (rowTotals.size < 2 || new Set(Array.from(cells.keys(), key => JSON.parse(key)[1])).size < 2) {
    return null;
  }
  return {
    profile_field: profileField,
    question_id: questionId,
    denominator: total,
    rows: Array.from(rowTotals, ([row, rowTotal]) => ({
      value: row,
      count: rowTotal,
      cells: Array.from(cells, ([key, count]) => {
        const [cellRow, cellValue] = JSON.parse(key);
        return cellRow === row ? {
          value: cellValue,
          count,
          row_percentage: Number((count / rowTotal * 100).toFixed(2))
        } : null;
      }).filter(Boolean)
    }))
  };
}

export function analyzeDemoResponses(scenario, responses = scenario?.synthetic_responses) {
  requireDemoResponses(scenario, responses);
  const questions = scenario.master_snapshot.snapshot.questions;
  const questionResults = questions.map(question => questionStatistics(question, responses));
  const profileDistributions = PROFILE_DISTRIBUTION_FIELDS.map(({ field, label }) => {
    const values = responses
      .map(response => response.respondent_profile?.[field])
      .filter(value => typeof value === "string" && value.trim());
    return {
      field,
      label,
      valid_response_count: values.length,
      distribution: frequencyDistribution(values, values.length)
    };
  });
  const summaries = questionResults.flatMap(result => {
    const top = highestDistributionItem(result.distribution);
    if (!top) return [];
    return [{
      question_id: result.question_id,
      text: `Dalam jawaban simulasi, "${top.value}" paling sering dipilih (${formatIndonesianInteger(top.count)} dari ${formatIndonesianInteger(result.valid_response_count)} jawaban; ${formatIndonesianPercentage(top.percentage)}).`
    }];
  });

  const crossTabs = questions
    .filter(question => !["matrix", "checkbox", "input", "textarea", "datetimeupload", "ranking"].includes(question.type))
    .slice(0, 3)
    .map(question => crossTabDemoResponses(scenario, responses, {
      profileField: "kelompok_usia",
      questionId: question.questionId
    }))
    .filter(Boolean);

  const result = {
    scenario_id: scenario.scenario_id,
    dataset_id: scenario.dataset_id,
    master_template_id: scenario.master_reference.id,
    master_snapshot_version_id: scenario.master_snapshot.version_id,
    computed_from_response_ids: responses.map(response => response.synthetic_response_id),
    data_source: DEMO_DATA_SOURCE,
    data_status: DEMO_DATASET_STATUS,
    response_count: responses.length,
    questions: questionResults,
    profile_distributions: profileDistributions,
    cross_tabs: crossTabs,
    findings: summaries,
    recommendations: dataDerivedRecommendations(questionResults),
    ai_interpretation: null,
    ai_interpretation_todo: AI_INTERPRETATION_TODO,
    presentation: demoPresentationMetadata()
  };
  scenario.analysis_output = result;
  return result;
}

export function buildDemoReport(scenario, analysis = scenario?.analysis_output, options = {}) {
  const report = createDemoReportDocument({ scenario, analysis, ...options });
  scenario.report_output = report;
  return report;
}
