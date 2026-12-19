/**
 * @typedef {Object} SyntheticRespondentProfile
 * @property {string} respondent_id
 * @property {string} nama_sintetis
 * @property {string} jenis_kelamin
 * @property {number} usia
 * @property {string} kelompok_usia
 * @property {string} pendidikan_terakhir
 * @property {string} pekerjaan
 * @property {string} pendapatan_pribadi_bulanan
 * @property {string} provinsi_simulasi
 * @property {string} kabupaten_kota_simulasi
 * @property {string} karakter_wilayah
 * @property {string} status_pemilik_usaha
 * @property {string} sektor_usaha_simulasi
 * @property {string} lama_usaha
 * @property {string} omzet_usaha_bulanan
 * @property {string} tag_relevansi
 * @property {string} label_dataset
 */

/**
 * @typedef {Object} DemoSyntheticResponse
 * @property {string} synthetic_response_id
 * @property {string} scenario_id
 * @property {string} dataset_id
 * @property {number} dataset_version
 * @property {string} respondent_id
 * @property {SyntheticRespondentProfile} respondent_profile
 * @property {string} master_template_id
 * @property {string} master_snapshot_version_id
 * @property {"synthetic_demo"} data_source
 * @property {"SYNTHETIC_DEMO_ONLY"} data_status
 * @property {Record<string, unknown>} answers
 */

/**
 * @typedef {Object} DemoAnalysisOutput
 * @property {string} scenario_id
 * @property {string} dataset_id
 * @property {string} master_template_id
 * @property {string} master_snapshot_version_id
 * @property {string[]} computed_from_response_ids
 * @property {number} response_count
 * @property {Array<Record<string, unknown>>} profile_distributions
 * @property {Array<Record<string, unknown>>} questions
 * @property {Array<Record<string, unknown>>} cross_tabs
 * @property {Array<Record<string, unknown>>} findings
 * @property {Array<Record<string, unknown>>} recommendations
 * @property {null} ai_interpretation
 */

/**
 * @typedef {Object} DemoReportOutput
 * @property {string} scenario_id
 * @property {string} dataset_id
 * @property {string} master_template_id
 * @property {string} master_snapshot_version_id
 * @property {string[]} source_response_ids
 * @property {string} title
 * @property {number} response_count
 * @property {number} report_schema_version
 * @property {string} report_engine_version
 * @property {{id: string, label: string, version: number, category: string|null}} template
 * @property {Array<Record<string, unknown>>} sections
 * @property {Array<Record<string, unknown>>} findings
 * @property {Array<Record<string, unknown>>} question_statistics
 * @property {Array<Record<string, unknown>>} cross_tabs
 * @property {Array<Record<string, unknown>>} recommendations
 * @property {null} ai_interpretation
 */

/**
 * @typedef {Object} DemoScenario
 * @property {string} scenario_id
 * @property {string} scenario_key
 * @property {string} name
 * @property {string} description
 * @property {"ready"|"not_ready"} readiness
 * @property {"synthetic_demo"} data_source
 * @property {"SYNTHETIC_DEMO_ONLY"} data_status
 * @property {string} dataset_id
 * @property {number} dataset_version
 * @property {Record<string, unknown>} master_reference
 * @property {{template_id: string, version_id: string, version_number: number, snapshot: Record<string, unknown>} | undefined} master_snapshot
 * @property {string[]} selected_respondent_ids
 * @property {DemoSyntheticResponse[]} synthetic_responses
 * @property {DemoAnalysisOutput | null} analysis_output
 * @property {DemoReportOutput | null} report_output
 * @property {{data_source: string, data_status: string, badge: string, disclaimer: string}} presentation
 * @property {string} readiness_reason
 */

export const DEMO_DATASET_ID = "demo-responden-id-100-v1";
export const DEMO_DATASET_VERSION = 1;
export const DEMO_DATASET_STATUS = "SYNTHETIC_DEMO_ONLY";
export const DEMO_DATA_SOURCE = "synthetic_demo";
export const DEMO_BADGE_LABEL = "DATA SIMULASI";
export const DEMO_DATASET_URL = new URL(
  "../../Dokumen/Master-Demo/surveiapp_100_responden_sintetis.json",
  import.meta.url
);

export const DEMO_DISCLAIMER =
  "DATA SIMULASI SURVEI. Seluruh nama, profil, jawaban, dan hasil survei pada contoh ini merupakan data sintetis untuk demonstrasi dan edukasi. Data tidak berasal dari responden nyata dan tidak menggambarkan hasil survei lapangan yang sebenarnya.";

export const DEMO_SCENARIOS = Object.freeze({
  akademik: Object.freeze({ label: "Akademik", relevanceTag: "akademik" }),
  bisnis: Object.freeze({ label: "Bisnis", relevanceTag: "bisnis" }),
  organisasi: Object.freeze({ label: "Organisasi", relevanceTag: "organisasi" }),
  pariwisata: Object.freeze({ label: "Pariwisata", relevanceTag: "pariwisata" }),
  umkm: Object.freeze({ label: "UMKM", relevanceTag: "umkm" })
});

const PROFILE_FIELDS = Object.freeze([
  "respondent_id",
  "nama_sintetis",
  "jenis_kelamin",
  "usia",
  "kelompok_usia",
  "pendidikan_terakhir",
  "pekerjaan",
  "pendapatan_pribadi_bulanan",
  "provinsi_simulasi",
  "kabupaten_kota_simulasi",
  "karakter_wilayah",
  "status_pemilik_usaha",
  "sektor_usaha_simulasi",
  "lama_usaha",
  "omzet_usaha_bulanan",
  "tag_relevansi",
  "label_dataset"
]);

const ALLOWED_RELEVANCE_TAGS = new Set(
  Object.values(DEMO_SCENARIOS).map(scenario => scenario.relevanceTag)
);

const DEMO_PRESENTATION = Object.freeze({
  data_source: DEMO_DATA_SOURCE,
  data_status: DEMO_DATASET_STATUS,
  badge: DEMO_BADGE_LABEL,
  disclaimer: DEMO_DISCLAIMER
});

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function requireNonEmptyString(value, label) {
  if (typeof value !== "string" || !value.trim()) {
    throw new TypeError(`${label} harus berupa teks yang tidak kosong.`);
  }
}

export function validateDemoDataset(dataset) {
  if (!isRecord(dataset)) throw new TypeError("Dataset demo harus berupa object.");
  if (dataset.dataset_id !== DEMO_DATASET_ID) {
    throw new TypeError("ID dataset demo tidak sesuai.");
  }
  if (dataset.version !== DEMO_DATASET_VERSION) {
    throw new TypeError("Versi dataset demo tidak sesuai.");
  }
  if (dataset.data_status !== DEMO_DATASET_STATUS) {
    throw new TypeError("Status dataset wajib SYNTHETIC_DEMO_ONLY.");
  }
  if (dataset.count !== 100 || !Array.isArray(dataset.records) || dataset.records.length !== 100) {
    throw new TypeError("Dataset demo harus berisi tepat 100 profil.");
  }

  const respondentIds = new Set();
  dataset.records.forEach((profile, index) => {
    if (!isRecord(profile)) throw new TypeError(`Profil ${index + 1} harus berupa object.`);
    const fields = Object.keys(profile);
    if (fields.length !== PROFILE_FIELDS.length ||
        PROFILE_FIELDS.some(field => !Object.prototype.hasOwnProperty.call(profile, field))) {
      throw new TypeError(`Kolom profil ${index + 1} tidak sesuai dengan dataset sumber.`);
    }

    const expectedId = `SIM-${String(index + 1).padStart(3, "0")}`;
    if (profile.respondent_id !== expectedId || respondentIds.has(profile.respondent_id)) {
      throw new TypeError(`ID profil ${index + 1} harus unik dan berurutan (${expectedId}).`);
    }
    respondentIds.add(profile.respondent_id);

    for (const field of PROFILE_FIELDS) {
      if (field === "usia") {
        if (!Number.isInteger(profile.usia) || profile.usia < 0) {
          throw new TypeError(`Usia profil ${profile.respondent_id} tidak valid.`);
        }
      } else if (field === "tag_relevansi") {
        if (typeof profile.tag_relevansi !== "string") {
          throw new TypeError(`Tag relevansi profil ${profile.respondent_id} harus berupa teks.`);
        }
      } else {
        requireNonEmptyString(profile[field], `${field} profil ${profile.respondent_id}`);
      }
    }

    const tags = profile.tag_relevansi
      .split(";")
      .map(tag => tag.trim())
      .filter(Boolean);
    if (tags.some(tag => !ALLOWED_RELEVANCE_TAGS.has(tag))) {
      throw new TypeError(`Tag relevansi profil ${profile.respondent_id} tidak dikenal.`);
    }
  });

  return true;
}

export async function loadDemoDataset(fetchImpl = globalThis.fetch) {
  if (typeof fetchImpl !== "function") {
    throw new TypeError("Fetch API diperlukan untuk memuat dataset demo.");
  }

  const response = await fetchImpl(DEMO_DATASET_URL);
  if (!response.ok) {
    throw new Error(`Dataset demo gagal dimuat (HTTP ${response.status}).`);
  }

  const dataset = await response.json();
  validateDemoDataset(dataset);
  return dataset;
}

export function demoPresentationMetadata() {
  return { ...DEMO_PRESENTATION };
}

export function getRelevantProfiles(dataset, scenarioKey) {
  validateDemoDataset(dataset);
  const scenario = DEMO_SCENARIOS[scenarioKey];
  if (!scenario) throw new TypeError(`Skenario demo tidak dikenal: ${scenarioKey}.`);

  return dataset.records.filter(profile =>
    profile.tag_relevansi
      .split(";")
      .map(tag => tag.trim())
      .includes(scenario.relevanceTag)
  );
}

export function createDemoScenario({
  dataset,
  scenarioId,
  scenarioKey,
  masterTemplateId,
  masterSnapshotVersionId,
  masterVersionNumber,
  masterSnapshot
}) {
  validateDemoDataset(dataset);
  const scenario = DEMO_SCENARIOS[scenarioKey];
  if (!scenario) throw new TypeError(`Skenario demo tidak dikenal: ${scenarioKey}.`);
  requireNonEmptyString(scenarioId, "ID skenario");
  requireNonEmptyString(masterTemplateId, "ID Master");
  requireNonEmptyString(masterSnapshotVersionId, "ID versi snapshot Master");
  if (!Number.isInteger(masterVersionNumber) || masterVersionNumber < 1) {
    throw new TypeError("Nomor versi snapshot Master harus bilangan bulat positif.");
  }
  if (!isRecord(masterSnapshot) || !Array.isArray(masterSnapshot.questions)) {
    throw new TypeError("Snapshot Master harus berupa object dengan daftar pertanyaan.");
  }

  return {
    scenario_id: scenarioId,
    scenario_key: scenarioKey,
    scenario_label: scenario.label,
    data_source: DEMO_DATA_SOURCE,
    data_status: DEMO_DATASET_STATUS,
    dataset_id: dataset.dataset_id,
    dataset_version: dataset.version,
    master_snapshot: {
      template_id: masterTemplateId,
      version_id: masterSnapshotVersionId,
      version_number: masterVersionNumber,
      snapshot: masterSnapshot
    },
    selected_respondent_ids: getRelevantProfiles(dataset, scenarioKey)
      .map(profile => profile.respondent_id),
    synthetic_responses: [],
    analysis_output: null,
    report_output: null,
    presentation: demoPresentationMetadata()
  };
}
