import {
  DEMO_DATA_SOURCE,
  DEMO_DATASET_STATUS,
  DEMO_DISCLAIMER,
  DEMO_BADGE_LABEL,
  getRelevantProfiles,
  loadDemoDataset
} from "./demo-dataset.js";
import {
  analyzeDemoResponses,
  buildDemoReport,
  DEMO_SCENARIO_CATALOG,
  prepareDemoScenario
} from "./demo-scenarios.js";
import { editDemoReportNarrative } from "./demo-report-engine.js";
import {
  downloadDemoExport,
  loadDemoExportLibraries,
  createDemoCsv,
  createDemoPdf,
  createDemoXlsx
} from "./demo-export-engine.js";
import {
  DEMO_REPORT_DESIGNER_VERSION,
  DEMO_REPORT_DESIGN_FONTS,
  DEMO_REPORT_COMPONENTS,
  applyDemoReportDesign,
  updateDemoReportDesignValue,
  createDefaultSurveiAppDesign,
  createAcademicDesign,
  createProfessionalDesign,
  readDemoReportDesignTemplates,
  saveDemoReportDesign,
  duplicateDemoReportDesign,
  deleteDemoReportDesign,
  resetDemoReportDesign
} from "./demo-report-designer.js";

export const DEMO_UI_TABS = Object.freeze([
  Object.freeze({ id: "kuesioner", label: "Kuesioner", disclaimer: DEMO_DISCLAIMER }),
  Object.freeze({ id: "profil", label: "Profil Responden", disclaimer: DEMO_DISCLAIMER }),
  Object.freeze({ id: "jawaban", label: "Jawaban Simulasi", disclaimer: DEMO_DISCLAIMER }),
  Object.freeze({ id: "analisis", label: "Analisis", disclaimer: DEMO_DISCLAIMER }),
  Object.freeze({ id: "laporan", label: "Laporan", disclaimer: DEMO_DISCLAIMER })
]);

export const DEMO_EXPORT_ACTIONS = Object.freeze([
  Object.freeze({ format: "pdf", label: "Unduh PDF", action: "export-report-pdf" }),
  Object.freeze({ format: "xlsx", label: "Unduh Excel", action: "export-report-xlsx" }),
  Object.freeze({ format: "csv", label: "Unduh CSV", action: "export-report-csv" })
]);

const UI_BLOCKED_SCENARIOS = Object.freeze({
  umkm: "Belum Siap: Master masih berstatus draft dan snapshot memakai textarea yang belum didukung renderer survei."
});

const QUESTION_TYPE_LABELS = Object.freeze({
  yesno: "Ya / Tidak",
  radio: "Pilihan tunggal",
  checkbox: "Pilihan jamak",
  scale: "Skala",
  stars: "Rating bintang",
  choice_ae: "Pilihan A–E",
  select: "Dropdown",
  toggle: "Toggle",
  matrix: "Matriks",
  ranking: "Ranking",
  input: "Isian",
  datetimeupload: "Tanggal / waktu",
  textarea: "Teks panjang"
});

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function getDemoPageState({ loading = false, error = "", items = [] } = {}) {
  if (loading) return "loading";
  if (error) return "error";
  return items.length ? "ready" : "empty";
}

export function getDemoCardState(scenarioKey, { loading = false, error = "", scenario = null } = {}) {
  const definition = DEMO_SCENARIO_CATALOG[scenarioKey];
  if (!definition) throw new TypeError(`Skenario demo tidak dikenal: ${scenarioKey}.`);
  if (UI_BLOCKED_SCENARIOS[scenarioKey]) {
    return {
      state: "not_ready",
      label: "Belum Siap",
      disabled: true,
      reason: UI_BLOCKED_SCENARIOS[scenarioKey]
    };
  }
  if (loading) return { state: "loading", label: "Memuat", disabled: true, reason: "" };
  if (error) return { state: "error", label: "Gagal Memuat", disabled: true, reason: error };
  if (scenario?.readiness === "ready" && scenario.synthetic_responses.length) {
    return { state: "ready", label: "Siap", disabled: false, reason: "" };
  }
  if (scenario?.readiness === "not_ready") {
    return {
      state: "not_ready",
      label: "Belum Siap",
      disabled: true,
      reason: scenario.readiness_reason
    };
  }
  return { state: "empty", label: "Belum Tersedia", disabled: true, reason: "Skenario belum memiliki data yang siap." };
}

export function createDemoUiModel(scenario, options = {}) {
  if (!scenario || scenario.readiness !== "ready" ||
      scenario.data_source !== DEMO_DATA_SOURCE ||
      scenario.data_status !== DEMO_DATASET_STATUS ||
      !Array.isArray(scenario.synthetic_responses) ||
      scenario.synthetic_responses.length === 0) {
    throw new TypeError("UI demo hanya dapat menampilkan skenario simulasi yang siap.");
  }
  const analysis = analyzeDemoResponses(scenario);
  const report = buildDemoReport(scenario, analysis, options);
  return { scenario, analysis, report };
}

export function demoReportExportPayload(report) {
  if (!isRecord(report) || report.data_source !== DEMO_DATA_SOURCE ||
      report.data_status !== DEMO_DATASET_STATUS ||
      report.presentation?.disclaimer !== DEMO_DISCLAIMER ||
      !Array.isArray(report.sections) ||
      report.sections.some(section => section.disclaimer !== DEMO_DISCLAIMER)) {
    throw new TypeError("Ekspor hanya menerima laporan demo dengan disclaimer lengkap.");
  }
  return { ...report, disclaimer: DEMO_DISCLAIMER, badge: DEMO_BADGE_LABEL };
}

function node(tag, className = "", text = "") {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function appendText(parent, tag, className, text) {
  const element = node(tag, className, text);
  parent.appendChild(element);
  return element;
}

function makeButton(label, className, action, disabled = false) {
  const button = node("button", className, label);
  button.type = "button";
  button.dataset.action = action;
  button.disabled = disabled;
  return button;
}

function makeBadge() {
  return node("span", "demo-badge", DEMO_BADGE_LABEL);
}

function makeDisclaimer(text = DEMO_DISCLAIMER) {
  const disclaimer = node("p", "demo-disclaimer", text);
  disclaimer.setAttribute("role", "note");
  return disclaimer;
}

function makePageHeading(title, description = "") {
  const header = node("header", "demo-page-heading");
  header.appendChild(makeBadge());
  appendText(header, "h1", "", title);
  if (description) appendText(header, "p", "", description);
  header.appendChild(makeDisclaimer());
  return header;
}

function tableElement(headers, rows, caption = DEMO_DISCLAIMER) {
  const wrap = node("div", "demo-table-wrap");
  const table = node("table", "demo-table");
  const captionNode = node("caption", "", caption);
  table.appendChild(captionNode);
  const thead = node("thead");
  const headerRow = node("tr");
  headers.forEach(header => headerRow.appendChild(node("th", "", header)));
  thead.appendChild(headerRow);
  table.appendChild(thead);

  const tbody = node("tbody");
  rows.forEach(row => {
    const tr = node("tr");
    row.forEach(value => tr.appendChild(node("td", "", formatValue(value))));
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  wrap.appendChild(table);
  return wrap;
}

function formatValue(value) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Ya" : "Tidak";
  if (Array.isArray(value)) return value.map(formatValue).join("; ");
  if (isRecord(value)) {
    if ("date" in value || "time" in value || "file" in value) {
      return [
        value.date ? `Tanggal: ${value.date}` : "",
        value.time ? `Waktu: ${value.time}` : "",
        value.file ? `Berkas: ${value.file}` : ""
      ].filter(Boolean).join(" · ") || "Tidak diisi";
    }
    return Object.entries(value).map(([key, item]) => `${key}: ${formatValue(item)}`).join("; ");
  }
  return String(value);
}

function addInfo(parent, label, value) {
  const info = node("div", "demo-info");
  appendText(info, "small", "", label);
  appendText(info, "strong", "", value);
  parent.appendChild(info);
}

function scenarioProfileCount(dataset, key) {
  const profiles = getRelevantProfiles(dataset, key);
  if (key === "akademik") return profiles.filter(profile => profile.pekerjaan === "Pelajar/Mahasiswa").length;
  if (key === "umkm") return profiles.filter(profile => profile.status_pemilik_usaha === "Ya").length;
  return profiles.length;
}

async function defaultListPublishedMasters() {
  const { OnlineApi } = await import("./online-api.js");
  if (!OnlineApi.isConfigured()) throw new Error("Katalog Master membutuhkan konfigurasi Supabase.");
  return OnlineApi.listPublishedMasterTemplates();
}

async function defaultLoadMasterConfig(templateId, versionId) {
  const { OnlineApi } = await import("./online-api.js");
  return OnlineApi.getMasterTemplateVersion(templateId, versionId);
}

function defaultValidateRenderer(config) {
  const renderer = globalThis.SurveiRenderer;
  if (!renderer || typeof renderer.validate !== "function") {
    throw new Error("Renderer kuesioner tidak tersedia untuk memvalidasi snapshot Master.");
  }
  renderer.validate(config);
}

function createFrame(root, title, description = "") {
  root.replaceChildren(makePageHeading(title, description));
}

function renderCatalog(root, dataset, cards, { loading = false, error = "", onRetry } = {}) {
  createFrame(
    root,
    "Demo Simulasi Survei",
    "Jelajahi alur Master, profil sintetis, jawaban simulasi, analisis, dan contoh laporan."
  );
  if (loading) {
    appendText(root, "p", "demo-loading", "Memuat dataset dan memeriksa snapshot Master…");
  }
  if (error) {
    const message = appendText(root, "p", "demo-message", error);
    message.setAttribute("role", "alert");
    root.appendChild(makeButton("Coba Lagi", "btn btn--secondary demo-back", "retry"));
  }

  const grid = node("div", "demo-card-grid");
  for (const [key, definition] of Object.entries(DEMO_SCENARIO_CATALOG)) {
    const cardState = cards.get(key) || getDemoCardState(key, { loading });
    const card = node("article", "demo-card");
    card.appendChild(makeBadge());
    appendText(card, "h2", "", definition.name);
    appendText(card, "p", "", definition.description);
    const status = node("span", `demo-status${cardState.state === "loading" ? " is-loading" : ""}${["error", "not_ready", "empty"].includes(cardState.state) ? " is-blocked" : ""}`, cardState.label);
    card.appendChild(status);

    const metadata = node("div", "demo-card__meta");
    addInfo(metadata, "Master code / ID", `${definition.masterCode} · ${definition.masterId}`);
    addInfo(metadata, "Snapshot Master", `${definition.snapshotVersionId} · v${definition.snapshotVersionNumber}`);
    addInfo(metadata, "Profil relevan", dataset ? String(scenarioProfileCount(dataset, key)) : "—");
    if (cardState.reason) appendText(metadata, "p", "demo-card__reason", cardState.reason);
    card.appendChild(metadata);
    const button = makeButton("Lihat Demo", "btn btn--primary", `open:${key}`, cardState.disabled);
    card.appendChild(button);
    grid.appendChild(card);
  }
  root.appendChild(grid);
  if (getDemoPageState({
    loading,
    error,
    items: Array.from(cards.values()).filter(card => card.state === "ready")
  }) === "empty") {
    const empty = appendText(root, "p", "demo-empty", "Belum ada skenario demo yang dapat ditampilkan.");
    empty.setAttribute("role", "status");
  }
}

function renderQuestionList(panel, scenario) {
  const questions = scenario.master_snapshot.snapshot.questions;
  if (!questions.length) {
    const empty = appendText(panel, "p", "demo-empty", "Snapshot tidak memiliki pertanyaan.");
    empty.setAttribute("role", "status");
    return;
  }
  const list = node("div", "demo-question-list");
  questions.forEach((question, index) => {
    const settings = question.typeSettings?.[question.type] || {};
    const card = node("article", "demo-question");
    const meta = node("div", "demo-question__meta");
    meta.append(
      node("span", "", `Pertanyaan ${index + 1}`),
      node("span", "", QUESTION_TYPE_LABELS[question.type] || question.type),
      node("span", "", question.required ? "Wajib diisi" : "Opsional")
    );
    card.appendChild(meta);
    appendText(card, "h3", "", question.title);
    if (Array.isArray(settings.options)) {
      const options = node("ul", "demo-question__options");
      settings.options.forEach(option => options.appendChild(node("li", "", option)));
      card.appendChild(options);
    } else if (question.type === "matrix") {
      appendText(card, "p", "", `Baris: ${(settings.rows || []).join(", ")} · Pilihan: ${(settings.cols || []).join(", ")}`);
    } else if (question.type === "ranking") {
      appendText(card, "p", "", `Urutan: ${(settings.options || []).join(", ")}`);
    } else if (question.type === "stars") {
      appendText(card, "p", "", `Skala 1–${settings.count} bintang`);
    } else if (question.type === "datetimeupload") {
      appendText(card, "p", "", [
        settings.includeDate ? "Tanggal" : "",
        settings.includeTime ? "Waktu" : "",
        settings.allowUpload ? "Unggah" : ""
      ].filter(Boolean).join(" · ") || "Tanpa isian tanggal, waktu, atau berkas");
    }
    list.appendChild(card);
  });
  panel.appendChild(list);
}

function renderProfiles(panel, scenario) {
  const profiles = scenario.synthetic_responses.map(response => response.respondent_profile);
  if (!profiles.length) {
    const empty = appendText(panel, "p", "demo-empty", "Belum ada profil yang cocok dengan skenario ini.");
    empty.setAttribute("role", "status");
    return;
  }
  appendText(panel, "p", "", `${profiles.length} profil simulasi terpilih dari dataset ${scenario.dataset_id}.`);
  panel.appendChild(tableElement(
    ["ID Demo", "Nama Sintetis", "Pekerjaan", "Kelompok Usia", "Kabupaten/Kota Simulasi", "Provinsi Simulasi", "Tag Relevansi"],
    profiles.map(profile => [
      profile.respondent_id,
      profile.nama_sintetis,
      profile.pekerjaan,
      profile.kelompok_usia,
      profile.kabupaten_kota_simulasi,
      profile.provinsi_simulasi,
      profile.tag_relevansi || "—"
    ])
  ));
}

function renderAnswers(panel, scenario, state) {
  const questions = scenario.master_snapshot.snapshot.questions;
  if (!scenario.synthetic_responses.length || !questions.length) {
    const empty = appendText(panel, "p", "demo-empty", "Belum ada jawaban sintetis untuk ditampilkan.");
    empty.setAttribute("role", "status");
    return;
  }
  const select = node("select", "demo-select");
  select.setAttribute("aria-label", "Pilih pertanyaan untuk melihat jawaban simulasi");
  questions.forEach(question => {
    const option = node("option", "", question.title);
    option.value = question.questionId;
    option.selected = question.questionId === state.questionId;
    select.appendChild(option);
  });
  if (!questions.some(question => question.questionId === state.questionId)) {
    state.questionId = questions[0].questionId;
    select.value = state.questionId;
  }
  select.dataset.action = "question-select";
  panel.appendChild(select);
  const question = questions.find(item => item.questionId === state.questionId);
  panel.appendChild(tableElement(
    ["ID Responden Demo", "Nama Sintetis", "Jawaban Simulasi"],
    scenario.synthetic_responses.map(response => [
      response.respondent_id,
      response.respondent_profile.nama_sintetis,
      response.answers[question.questionId]
    ])
  ));
}

function renderChart(parent, title, distribution) {
  if (!distribution?.length) return;
  const figure = node("figure", "demo-chart");
  figure.appendChild(node("figcaption", "", `${title}. ${DEMO_DISCLAIMER}`));
  const list = node("div", "demo-chart__list");
  distribution.forEach(item => {
    const row = node("div", "demo-chart__row");
    row.appendChild(node("span", "demo-chart__label", item.value));
    const track = node("span", "demo-chart__track");
    const bar = node("span", "demo-chart__bar");
    bar.style.setProperty("--demo-bar-width", `${Math.max(0, Math.min(100, item.percentage))}%`);
    track.appendChild(bar);
    row.append(track, node("span", "demo-chart__value", `${item.count} · ${item.percentage}%`));
    list.appendChild(row);
  });
  figure.appendChild(list);
  parent.appendChild(figure);
}

function renderDescriptiveStats(parent, stats) {
  if (!stats) return;
  const cards = node("div", "demo-stat-grid");
  for (const [label, value] of [
    ["Jumlah jawaban", stats.count],
    ["Rata-rata", stats.mean],
    ["Median", stats.median],
    ["Minimum", stats.minimum],
    ["Maksimum", stats.maximum]
  ]) {
    const item = node("div", "demo-stat");
    item.append(node("small", "", label), node("strong", "", String(value)));
    cards.appendChild(item);
  }
  parent.append(makeDisclaimer(), cards);
}

function renderAnalysis(panel, model) {
  const { analysis } = model;
  appendText(panel, "p", "", `${analysis.response_count} respons sintetis dihitung untuk snapshot ${analysis.master_snapshot_version_id}.`);
  if (!analysis.response_count) {
    const empty = appendText(panel, "p", "demo-empty", "Belum ada respons simulasi untuk dianalisis.");
    empty.setAttribute("role", "status");
    return;
  }
  for (const result of analysis.questions) {
    appendText(panel, "h3", "", result.title);
    panel.appendChild(makeDisclaimer());
    if (result.distribution?.length) {
      panel.appendChild(tableElement(
        ["Nilai / Opsi", "Jumlah", "Persentase"],
        result.distribution.map(item => [item.value, item.count, `${item.percentage}%`])
      ));
      renderChart(panel, result.title, result.distribution);
    }
    if (result.descriptive_statistics) renderDescriptiveStats(panel, result.descriptive_statistics);
    if (result.rows) {
      result.rows.forEach(row => {
        appendText(panel, "h4", "", row.label);
        panel.appendChild(tableElement(
          ["Pilihan", "Jumlah", "Persentase"],
          row.distribution.map(item => [item.value, item.count, `${item.percentage}%`])
        ));
        renderChart(panel, row.label, row.distribution);
      });
    }
  }

  appendText(panel, "h2", "", "Ringkasan Temuan");
  panel.appendChild(makeDisclaimer());
  if (analysis.findings.length) {
    const findings = node("ul", "demo-list");
    analysis.findings.forEach(item => findings.appendChild(node("li", "", item.text)));
    panel.appendChild(findings);
  } else {
    appendText(panel, "p", "demo-empty", "Belum tersedia ringkasan jawaban terstruktur.");
  }

  appendText(panel, "h2", "", "Rekomendasi");
  panel.appendChild(makeDisclaimer());
  if (analysis.recommendations.length) {
    const recommendations = node("ul", "demo-list");
    analysis.recommendations.forEach(item => recommendations.appendChild(node("li", "", item.text)));
    panel.appendChild(recommendations);
  } else {
    appendText(panel, "p", "demo-empty", "Belum ada rekomendasi berbasis skor untuk jawaban ini.");
  }

  appendText(panel, "h2", "", "Tabulasi Silang");
  panel.appendChild(makeDisclaimer());
  if (analysis.cross_tabs.length) {
    analysis.cross_tabs.forEach(table => {
      const question = model.scenario.master_snapshot.snapshot.questions
        .find(item => item.questionId === table.question_id);
      appendText(panel, "h3", "", `${table.profile_field} × ${question?.title || table.question_id}`);
      const rows = table.rows.flatMap(row =>
        row.cells.map(cell => [row.value, cell.value, cell.count, `${cell.row_percentage}%`])
      );
      panel.appendChild(tableElement(
        ["Kelompok Profil", "Jawaban", "Jumlah", "Persentase dalam Kelompok"],
        rows
      ));
    });
  } else {
    appendText(panel, "p", "demo-empty", "Tidak ada tabulasi silang yang memenuhi syarat variasi data.");
  }

  appendText(panel, "h2", "", "Interpretasi AI");
  panel.appendChild(makeDisclaimer());
  const aiNote = appendText(
    panel,
    "p",
    "demo-ai-note",
    "Belum tersedia. Angka dan ringkasan di atas dihitung oleh adapter; interpretasi AI masih TODO."
  );
  aiNote.setAttribute("role", "note");
}

function reportTextInput(labelText, field, value, action, type = "text") {
  const label = node("label", "demo-designer-field");
  appendText(label, "span", "", labelText);
  const input = node("input", "demo-select");
  input.type = type;
  input.value = value || "";
  input.dataset.designerField = field;
  input.dataset.action = action;
  label.appendChild(input);
  return label;
}

function renderReportDesigner(panel, model, state) {
  const templates = readDemoReportDesignTemplates();
  const scenarioId = model.scenario.scenario_id;
  const design = state.reportDesignConfigs[scenarioId] || createDefaultSurveiAppDesign();
  const designer = node("section", "demo-report-designer");
  appendText(designer, "h2", "", "Pengaturan Desain & Identitas");

  const templateRow = node("div", "demo-designer-grid");
  const templateLabel = node("label", "demo-designer-field");
  appendText(templateLabel, "span", "", "Template");
  const select = node("select", "demo-select");
  select.dataset.action = "design-template";
  templates.forEach(template => {
    const option = node("option", "", template.name);
    option.value = template.id;
    option.selected = template.id === design.id;
    select.appendChild(option);
  });
  templateLabel.appendChild(select);
  templateRow.appendChild(templateLabel);
  templateRow.appendChild(reportTextInput("Nama template", "name", design.name, "design-name"));
  const baseLabel = node("label", "demo-designer-field");
  appendText(baseLabel, "span", "", "Template dasar");
  const baseSelect = node("select", "demo-select");
  baseSelect.dataset.action = "design-base-template";
  [["academic", "Akademik"], ["professional", "Profesional"]].forEach(([value, label]) => {
    const option = node("option", "", label);
    option.value = value;
    option.selected = value === design.baseTemplate;
    baseSelect.appendChild(option);
  });
  baseLabel.appendChild(baseSelect);
  templateRow.appendChild(baseLabel);
  designer.appendChild(templateRow);

  appendText(designer, "h3", "", "Identitas");
  const identityGrid = node("div", "demo-designer-grid");
  identityGrid.appendChild(reportTextInput("Nama institusi", "identity.institutionName", design.identity.institutionName, "design-identity"));
  identityGrid.appendChild(reportTextInput("Alamat", "identity.address", design.identity.address, "design-identity"));
  identityGrid.appendChild(reportTextInput("Website", "identity.website", design.identity.website, "design-identity"));
  identityGrid.appendChild(reportTextInput("Kontak", "identity.contact", design.identity.contact, "design-identity"));
  identityGrid.appendChild(reportTextInput("Nama penyusun", "identity.authorName", design.identity.authorName, "design-identity"));
  identityGrid.appendChild(reportTextInput("Jabatan penyusun", "identity.authorPosition", design.identity.authorPosition, "design-identity"));
  designer.appendChild(identityGrid);

  const logoLabel = node("label", "demo-designer-field");
  appendText(logoLabel, "span", "", "Logo");
  const logoInput = node("input", "demo-select");
  logoInput.type = "file";
  logoInput.accept = "image/png,image/jpeg,image/svg+xml";
  logoInput.dataset.action = "design-logo";
  logoLabel.appendChild(logoInput);
  designer.appendChild(logoLabel);
  if (design.identity.logoUrl) {
    const logo = node("img", "demo-designer-logo-preview");
    logo.src = design.identity.logoUrl;
    logo.alt = "Pratinjau logo";
    designer.appendChild(logo);
  }

  appendText(designer, "h3", "", "Desain");
  const designGrid = node("div", "demo-designer-grid");
  designGrid.appendChild(reportTextInput("Warna utama", "design.primaryColor", design.design.primaryColor, "design-config", "color"));
  designGrid.appendChild(reportTextInput("Warna aksen", "design.accentColor", design.design.accentColor, "design-config", "color"));
  const fontLabel = node("label", "demo-designer-field");
  appendText(fontLabel, "span", "", "Tipografi");
  const fontSelect = node("select", "demo-select");
  fontSelect.dataset.action = "design-font";
  Object.values(DEMO_REPORT_DESIGN_FONTS).forEach(font => {
    const option = node("option", "", font);
    option.value = font;
    option.selected = font === design.design.typography;
    fontSelect.appendChild(option);
  });
  fontLabel.appendChild(fontSelect);
  designGrid.appendChild(fontLabel);

  const coverLabel = node("label", "demo-designer-field");
  appendText(coverLabel, "span", "", "Desain cover");
  const coverSelect = node("select", "demo-select");
  coverSelect.dataset.action = "design-cover";
  [["centered", "Sampul tengah"], ["left", "Sampul kiri"]].forEach(([value, label]) => {
    const option = node("option", "", label);
    option.value = value;
    option.selected = value === design.design.coverStyle;
    coverSelect.appendChild(option);
  });
  coverLabel.appendChild(coverSelect);
  designGrid.appendChild(coverLabel);
  designer.appendChild(designGrid);

  const toggles = node("div", "demo-designer-toggles");
  [
    ["header", "Header"],
    ["footer", "Footer"],
    ["pageNumbers", "Nomor halaman"],
    ["confidentialityLabel", "Label kerahasiaan"]
  ].forEach(([field, label]) => {
    const item = node("label", "demo-designer-toggle");
    const checkbox = node("input");
    checkbox.type = "checkbox";
    checkbox.checked = Boolean(design.design[field]);
    checkbox.dataset.action = "design-toggle";
    checkbox.dataset.designerField = `design.${field}`;
    item.appendChild(checkbox);
    appendText(item, "span", "", label);
    toggles.appendChild(item);
  });
  designer.appendChild(toggles);
  designer.appendChild(reportTextInput(
    "Teks kerahasiaan",
    "design.confidentialityText",
    design.design.confidentialityText,
    "design-config"
  ));

  appendText(designer, "h3", "", "Komponen laporan");
  const components = node("div", "demo-designer-toggles");
  DEMO_REPORT_COMPONENTS.forEach(id => {
    const item = node("label", "demo-designer-toggle");
    const checkbox = node("input");
    checkbox.type = "checkbox";
    checkbox.checked = Boolean(design.components[id]);
    checkbox.dataset.action = "design-component";
    checkbox.dataset.designerField = id;
    checkbox.disabled = ["methodology", "conclusion", "recommendations", "limitations"].includes(id);
    item.appendChild(checkbox);
    appendText(item, "span", "", id.replaceAll("_", " "));
    components.appendChild(item);
  });
  designer.appendChild(components);

  const actions = node("div", "demo-export-toolbar");
  actions.appendChild(makeButton("Simpan Template", "btn btn--primary", "design-save"));
  actions.appendChild(makeButton("Duplikasi", "btn btn--secondary", "design-duplicate"));
  actions.appendChild(makeButton("Hapus Template", "btn btn--secondary", "design-delete"));
  actions.appendChild(makeButton("Kembalikan Default", "btn btn--secondary", "design-reset"));
  designer.appendChild(actions);
  appendText(designer, "p", "demo-export-status", "Template demo disimpan hanya di browser lokal.");
  panel.appendChild(designer);
}

function renderReport(panel, model, state) {
  const report = model.report;
  const toolbar = node("div", "demo-report-toolbar");
  const templateLabel = node("label", "demo-report-template");
  appendText(templateLabel, "span", "", "Template laporan");
  const templateSelect = node("select", "demo-select");
  templateSelect.setAttribute("aria-label", "Pilih template laporan");
  templateSelect.dataset.action = "report-template";
  [
    ["academic", "Laporan Akademik"],
    ["professional", "Laporan Profesional"]
  ].forEach(([value, label]) => {
    const option = node("option", "", label);
    option.value = value;
    option.selected = report.template.id === value;
    templateSelect.appendChild(option);
  });
  templateLabel.appendChild(templateSelect);
  toolbar.append(templateLabel, node("span", "demo-report-preview-label", "Pratinjau · angka terkunci dari analisis"));
  toolbar.appendChild(makeButton(
    state.reportDesignerOpen ? "Tutup Pengaturan Desain" : "Pengaturan Desain & Identitas",
    "btn btn--secondary",
    "toggle-report-designer"
  ));
  panel.appendChild(toolbar);
  if (state.reportDesignerOpen) renderReportDesigner(panel, model, state);
  const exportToolbar = node("div", "demo-export-toolbar");
  for (const exportAction of DEMO_EXPORT_ACTIONS) {
    exportToolbar.appendChild(makeButton(
      exportAction.label,
      exportAction.format === "csv" ? "btn btn--secondary" : "btn btn--primary",
      exportAction.action
    ));
  }
  exportToolbar.appendChild(makeButton("Ekspor JSON", "btn btn--secondary", "export-report"));
  panel.appendChild(exportToolbar);
  panel.appendChild(node("p", "demo-export-status", "Siap mengunduh laporan demo."));

  const design = report.designer;
  if (design?.design?.header) {
    const previewHeader = node("div", "demo-report-preview-header");
    previewHeader.style.background = design.design.primaryColor;
    previewHeader.style.color = "#fff";
    if (design.identity.logoUrl) {
      const headerLogo = node("img", "demo-report-preview-header__logo");
      headerLogo.src = design.identity.logoUrl;
      headerLogo.alt = "";
      previewHeader.appendChild(headerLogo);
    }
    appendText(previewHeader, "strong", "", design.identity.institutionName || "Survei App");
    panel.appendChild(previewHeader);
  }

  for (const section of report.sections) {
    const container = node("section", "demo-report-section");
    container.dataset.section = section.id;
    const heading = appendText(container, "h2", "", section.title);
    heading.id = `demo-report-section-${section.id}`;
    container.setAttribute("aria-labelledby", heading.id);
    container.appendChild(makeDisclaimer());
    const content = section.content;

    if (section.id === "cover") {
      const cover = node("div", "demo-report-cover");
      const design = report.designer;
      if (design) {
        cover.style.setProperty("--report-primary", design.design.primaryColor);
        cover.style.setProperty("--report-accent", design.design.accentColor);
        cover.style.fontFamily = design.design.typography;
        cover.classList.toggle("is-left", design.design.coverStyle === "left");
      }
      const brand = node("div", "demo-report-brand");
      const logo = node("img", "demo-report-brand__logo");
      logo.src = design?.identity?.logoUrl || "assets/images/logo.svg";
      logo.alt = "Logo Survei App";
      brand.append(logo, node("strong", "", content.platform_identity));
      cover.appendChild(brand);
      cover.appendChild(makeBadge());
      appendText(cover, "h3", "", content.title);
      const institution = design?.identity?.institutionName || content.organization;
      const institutionParagraph = appendText(cover, "p", "", institution
        ? `Penyelenggara: ${institution}`
        : "Penyelenggara tidak dicantumkan pada sumber demo.");
      institutionParagraph.dataset.reportIdentity = "institution";
      if (design?.identity?.address) {
        const paragraph = appendText(cover, "p", "", design.identity.address);
        paragraph.dataset.reportIdentity = "address";
      }
      if (design?.identity?.website) {
        const paragraph = appendText(cover, "p", "", design.identity.website);
        paragraph.dataset.reportIdentity = "website";
      }
      if (design?.identity?.contact) {
        const paragraph = appendText(cover, "p", "", design.identity.contact);
        paragraph.dataset.reportIdentity = "contact";
      }
      if (content.author) appendText(cover, "p", "", content.author);
      if (design?.identity?.authorName) {
        const author = appendText(cover, "p", "", `${design.identity.authorName}${design.identity.authorPosition ? ` — ${design.identity.authorPosition}` : ""}`);
        author.dataset.reportIdentity = "author";
      }
      appendText(cover, "p", "", `Tanggal laporan: ${content.report_date}`);
      appendText(cover, "p", "", `Periode survei: ${content.survey_period || "Tidak tersedia pada sumber demo"}`);
      if (design?.design?.confidentialityLabel) {
        const confidentiality = appendText(cover, "p", "demo-confidentiality", design.design.confidentialityText);
        confidentiality.dataset.reportIdentity = "confidentiality";
      }
      container.appendChild(cover);
    } else if (section.id === "executive_summary") {
      appendText(container, "p", "", content.purpose);
      appendText(container, "p", "", `Jumlah respons simulasi: ${content.respondent_count}`);
      renderReportList(container, "Temuan utama", content.findings);
      renderReportList(container, "Rekomendasi utama", content.recommendations);
    } else if (section.id === "introduction" || section.id === "purpose_scope") {
      appendText(container, "p", "", `Tujuan: ${content.purpose}`);
      appendText(container, "p", "", `Ruang lingkup instrumen: ${content.question_count} pertanyaan dari snapshot Master.`);
      renderReportList(container, "Indikator / pertanyaan", content.indicators.map(item => ({ text: item.title })));
    } else if (section.id === "methodology") {
      container.appendChild(tableElement(
        ["Aspek Metodologi", "Informasi"],
        [
          ["Sumber data", `${content.data_source} · ${content.data_status}`],
          ["Jumlah respons", content.respondent_count],
          ["Periode pengumpulan", content.collection_period || "Tidak tersedia"],
          ["Populasi", content.population || "Tidak tersedia"],
          ["Metode sampel", content.sample_method],
          ["Pengumpulan data", content.collection_method],
          ["Master / snapshot", `${content.master_template_id} · ${content.master_snapshot_version_id} (v${content.master_snapshot_version})`]
        ]
      ));
      renderReportList(container, "Metode analisis", content.analysis_methods.map(text => ({ text })));
    } else if (section.id === "respondent_profile") {
      appendText(container, "p", "", `${content.respondent_count} profil responden sintetis yang relevan dengan skenario.`);
      content.distributions.forEach(profile => {
        appendText(container, "h3", "", profile.label);
        if (report.designer?.components?.tables !== false) {
          container.appendChild(tableElement(
            ["Kategori", "Jumlah", "Persentase"],
            profile.distribution.map(item => [item.value, item.count, `${item.percentage}%`]),
            `${profile.label}. ${DEMO_DISCLAIMER}`
          ));
        }
        if (report.designer?.components?.charts !== false) {
          renderChart(container, profile.label, profile.distribution);
        }
      });
    } else if (section.id === "key_findings") {
      renderReportList(container, "Temuan terhitung", content.findings);
    } else if (section.id === "results") {
      content.statistics.forEach(result => {
        appendText(container, "h3", "", result.title);
        if (result.distribution?.length) {
          if (report.designer?.components?.tables !== false) {
            container.appendChild(tableElement(
              ["Nilai / Opsi", "Jumlah", "Persentase"],
              result.distribution.map(item => [item.value, item.count, `${item.percentage}%`]),
              `${result.title}. ${DEMO_DISCLAIMER}`
            ));
          }
          const chart = content.charts.find(item => item.question_id === result.question_id &&
            item.source === `analysis.questions.${result.question_id}.distribution`);
          if (chart && report.designer?.components?.charts !== false) renderChart(container, chart.title, chart.data);
          if (result.descriptive_statistics) renderDescriptiveStats(container, result.descriptive_statistics);
        } else if (result.rows) {
          result.rows.forEach(row => {
            appendText(container, "h4", "", row.label);
            if (report.designer?.components?.tables !== false) {
              container.appendChild(tableElement(
                ["Pilihan", "Jumlah", "Persentase"],
                row.distribution.map(item => [item.value, item.count, `${item.percentage}%`]),
                `${row.label}. ${DEMO_DISCLAIMER}`
              ));
            }
            const chart = content.charts.find(item => item.question_id === result.question_id &&
              item.title === row.label);
            if (chart && report.designer?.components?.charts !== false) renderChart(container, chart.title, chart.data);
          });
        } else {
          appendText(container, "p", "demo-empty", `${result.valid_response_count} jawaban tersedia; tipe ini belum diringkas menjadi distribusi.`);
        }
      });
      renderReportCrossTabs(container, content.cross_tabs);
    } else if (section.id === "interpretation") {
      renderReportList(container, "Ringkasan berbasis angka", content.findings);
      renderReportCrossTabs(container, content.cross_tabs);
      appendText(container, "p", "demo-ai-note", `Interpretasi AI belum dijalankan. ${content.ai_status}`);
    } else if (section.id === "conclusion") {
      appendText(container, "p", "", "Kesimpulan harus disusun berdasarkan temuan terhitung di bawah dan tidak mewakili hasil lapangan.");
      renderReportList(container, "Dasar kesimpulan", content.evidence);
    } else if (section.id === "recommendations") {
      renderReportList(container, "Rekomendasi hasil analisis", content.items);
    } else if (section.id === "action_plan") {
      appendText(container, "p", "demo-empty", "Rencana tindak lanjut belum diisi; tambahkan secara kontekstual sebelum distribusi.");
    } else if (section.id === "limitations") {
      renderReportList(container, "Batas interpretasi", content.items.map(text => ({ text })));
    } else if (section.id === "appendices") {
      appendText(container, "p", "", `Master ${content.master_template_id} · snapshot ${content.master_snapshot_version_id}`);
      renderReportList(container, "Instrumen snapshot", content.questions.map((question, index) => ({
        text: `${index + 1}. ${question.title} (${question.type})`
      })));
    }

    if (section.narrative_editable) renderNarrativeEditor(container, section);
    panel.appendChild(container);
  }

  if (design?.design?.footer) {
    const footer = node("div", "demo-report-preview-footer");
    appendText(footer, "span", "", DEMO_BADGE_LABEL);
    if (design.design.confidentialityLabel) {
      const confidentiality = appendText(footer, "strong", "", design.design.confidentialityText);
      confidentiality.dataset.reportConfidentiality = "";
    }
    if (design.design.pageNumbers) appendText(footer, "span", "", "Nomor halaman aktif");
    panel.appendChild(footer);
  }
}

function renderReportList(parent, title, items) {
  appendText(parent, "h3", "", title);
  if (!items.length) {
    appendText(parent, "p", "demo-empty", "Belum ada data terhitung untuk bagian ini.");
    return;
  }
  const list = node("ul", "demo-list");
  items.forEach(item => list.appendChild(node("li", "", item.text || item.value || "")));
  parent.appendChild(list);
}

function renderReportCrossTabs(parent, crossTabs) {
  if (!crossTabs.length) return;
  appendText(parent, "h3", "", "Tabulasi silang");
  crossTabs.forEach(table => {
    const title = `${table.profile_field} × ${table.question_id}`;
    appendText(parent, "h4", "", title);
    const rows = table.rows.flatMap(row =>
      row.cells.map(cell => [row.value, cell.value, cell.count, `${cell.row_percentage}%`])
    );
    parent.appendChild(tableElement(
      ["Kelompok profil", "Jawaban", "Jumlah", "Persentase dalam kelompok"],
      rows,
      `${title}. ${DEMO_DISCLAIMER}`
    ));
  });
}

function renderNarrativeEditor(parent, section) {
  const label = node("label", "demo-report-editor");
  appendText(label, "span", "", `Catatan penyunting — ${section.title}`);
  const textarea = node("textarea", "demo-report-editor__input", section.narrative);
  textarea.value = section.narrative;
  textarea.setAttribute("aria-label", `Catatan penyunting — ${section.title}`);
  textarea.maxLength = 10000;
  textarea.rows = 3;
  textarea.dataset.reportNarrative = section.id;
  label.appendChild(textarea);
  appendText(label, "small", "", "Tersimpan hanya di pratinjau saat ini; angka dan data sumber tidak berubah.");
  parent.appendChild(label);
}

function renderScenario(root, model, state) {
  const { scenario } = model;
  createFrame(root, scenario.name, scenario.description);
  const back = makeButton("← Kembali ke Katalog Demo", "btn btn--secondary demo-back", "back");
  root.appendChild(back);

  const info = node("div", "demo-info-grid");
  addInfo(info, "Master", `${scenario.master_reference.code} · ${scenario.master_reference.id}`);
  addInfo(info, "Snapshot versi", `${scenario.master_snapshot.version_id} · v${scenario.master_snapshot.version_number}`);
  addInfo(info, "Sumber data", `${scenario.data_source} · ${scenario.dataset_id} v${scenario.dataset_version}`);
  addInfo(info, "Jumlah profil / respons", String(scenario.synthetic_responses.length));
  root.appendChild(info);

  const tabs = node("div", "demo-tabs");
  tabs.setAttribute("role", "tablist");
  tabs.setAttribute("aria-label", "Bagian skenario demo");
  DEMO_UI_TABS.forEach(tab => {
    const button = node("button", "demo-tab", tab.label);
    button.type = "button";
    button.id = `demo-tab-${tab.id}`;
    button.dataset.action = `tab:${tab.id}`;
    button.setAttribute("role", "tab");
    button.setAttribute("aria-selected", String(tab.id === state.activeTab));
    button.setAttribute("aria-controls", "demo-panel");
    tabs.appendChild(button);
  });
  root.appendChild(tabs);

  const panel = node("section", "demo-panel");
  panel.id = "demo-panel";
  panel.setAttribute("role", "tabpanel");
  panel.setAttribute("aria-labelledby", `demo-tab-${state.activeTab}`);
  panel.appendChild(makeDisclaimer());
  if (state.activeTab === "kuesioner") renderQuestionList(panel, scenario);
  else if (state.activeTab === "profil") renderProfiles(panel, scenario);
  else if (state.activeTab === "jawaban") renderAnswers(panel, scenario, state);
  else if (state.activeTab === "analisis") renderAnalysis(panel, model);
  else if (state.activeTab === "laporan") renderReport(panel, model, state);
  root.appendChild(panel);
}

function downloadReport(report) {
  const payload = demoReportExportPayload(report);
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = node("a");
  anchor.href = url;
  anchor.download = `${report.report_id}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

export function mountDemoUI(root, adapters = {}) {
  if (!root || typeof root.replaceChildren !== "function") {
    throw new TypeError("Elemen root UI Demo diperlukan.");
  }
  const datasetLoader = adapters.loadDataset || loadDemoDataset;
  const listMasters = adapters.listPublishedMasters || defaultListPublishedMasters;
  const loadMasterConfig = adapters.loadMasterConfig || defaultLoadMasterConfig;
  const validateRenderer = adapters.validateRenderer || defaultValidateRenderer;
  const scenarios = new Map();
  const cards = new Map();
  let dataset = null;
  let activeModel = null;
  const state = {
    activeTab: "kuesioner",
    questionId: "",
    reportTemplateTypes: {},
    reportNarratives: {},
    reportDesignerOpen: false,
    reportDesignConfigs: {}
  };

  function showCatalog(options = {}) {
    renderCatalog(root, dataset, cards, options);
  }

  function render() {
    if (activeModel) renderScenario(root, activeModel, state);
    else showCatalog();
  }

  function refreshActiveReportDesign(design, options = {}) {
    if (!activeModel) return;
    const scenarioId = activeModel.scenario.scenario_id;
    state.reportDesignConfigs[scenarioId] = design;
    activeModel.report = applyDemoReportDesign(buildDemoReport(
      activeModel.scenario,
      activeModel.analysis,
      {
        templateType: state.reportTemplateTypes[scenarioId] || activeModel.report.template.id,
        narrativeEdits: state.reportNarratives[scenarioId] || {}
      }
    ), design);
    if (options.rerender === false) {
      updateReportDesignPreview(activeModel.report);
      return;
    }
    render();
  }

  function updateReportDesignPreview(report) {
    const design = report.designer;
    if (!design) return;
    const cover = root.querySelector(".demo-report-cover");
    if (cover) {
      cover.style.setProperty("--report-primary", design.design.primaryColor);
      cover.style.setProperty("--report-accent", design.design.accentColor);
      cover.style.fontFamily = design.design.typography;
      cover.classList.toggle("is-left", design.design.coverStyle === "left");

      const institution = cover.querySelector("[data-report-identity='institution']");
      if (institution) institution.textContent = `Penyelenggara: ${design.identity.institutionName || "Survei App"}`;
      function ensureIdentityParagraph(key, text, className = "") {
        let paragraph = cover.querySelector(`[data-report-identity='${key}']`);
        if (!text) {
          if (paragraph) paragraph.remove();
          return;
        }
        if (!paragraph) {
          paragraph = node("p", className, text);
          paragraph.dataset.reportIdentity = key;
          const footerMarker = cover.querySelector("p:last-of-type");
          if (footerMarker) cover.insertBefore(paragraph, footerMarker);
          else cover.appendChild(paragraph);
        } else {
          paragraph.textContent = text;
        }
      }
      ensureIdentityParagraph("address", design.identity.address);
      ensureIdentityParagraph("website", design.identity.website);
      ensureIdentityParagraph("contact", design.identity.contact);
      const author = cover.querySelector("[data-report-identity='author']");
      if (author) {
        author.textContent = design.identity.authorName
          ? `${design.identity.authorName}${design.identity.authorPosition ? ` — ${design.identity.authorPosition}` : ""}`
          : "";
      }
      if (!design.identity.authorName && author) author.remove();
      if (design.identity.authorName && !author) {
        ensureIdentityParagraph(
          "author",
          `${design.identity.authorName}${design.identity.authorPosition ? ` — ${design.identity.authorPosition}` : ""}`
        );
      }
      const confidentiality = cover.querySelector("[data-report-identity='confidentiality']");
      if (confidentiality) confidentiality.textContent = design.design.confidentialityText;
    }
    const header = root.querySelector(".demo-report-preview-header");
    if (header) {
      header.style.background = design.design.primaryColor;
      const headerName = header.querySelector("strong");
      if (headerName) headerName.textContent = design.identity.institutionName || "Survei App";
    }
    const footer = root.querySelector(".demo-report-preview-footer");
    if (footer) {
      const confidentiality = footer.querySelector("[data-report-confidentiality]");
      if (confidentiality) confidentiality.textContent = design.design.confidentialityText;
    }
  }

  async function runDemoExport(format, button) {
    if (!activeModel) return;
    const status = root.querySelector(".demo-export-status");
    const exportButtons = Array.from(root.querySelectorAll("[data-action^='export-report']"));
    exportButtons.forEach(item => { item.disabled = true; });
    if (status) status.textContent = `Menyiapkan unduhan ${format.toUpperCase()}…`;

    try {
      let result;
      if (format === "csv") {
        result = createDemoCsv(activeModel.report, activeModel.scenario, activeModel.analysis);
      } else if (format === "xlsx") {
        const libraries = await loadDemoExportLibraries();
        result = await createDemoXlsx(activeModel.report, activeModel.scenario, activeModel.analysis, {
          ExcelJS: libraries.ExcelJS
        });
      } else if (format === "pdf") {
        const libraries = await loadDemoExportLibraries();
        result = await createDemoPdf(activeModel.report, activeModel.scenario, activeModel.analysis, {
          jsPDF: libraries.jsPDF
        });
      } else {
        throw new TypeError(`Format ekspor tidak dikenal: ${format}.`);
      }
      const filename = downloadDemoExport(result);
      if (status) status.textContent = `Berhasil mengunduh ${filename}.`;
    } catch (error) {
      console.error(`Ekspor demo ${format} gagal.`, error);
      if (status) {
        status.textContent = `Ekspor ${format.toUpperCase()} gagal. ${error.message || "Library atau browser tidak mendukung ekspor."}`;
        status.setAttribute("role", "alert");
      }
    } finally {
      exportButtons.forEach(item => { item.disabled = false; });
      if (button) button.disabled = false;
    }
  }

  async function load() {
    activeModel = null;
    dataset = null;
    scenarios.clear();
    cards.clear();
    showCatalog({ loading: true });

    try {
      dataset = await datasetLoader();
    } catch (error) {
      console.error("Dataset demo gagal dimuat.", error);
      showCatalog({ error: `Dataset demo gagal dimuat: ${error.message}` });
      return;
    }

    const definitions = Object.entries(DEMO_SCENARIO_CATALOG)
      .filter(([key]) => !UI_BLOCKED_SCENARIOS[key]);
    for (const [key] of Object.entries(DEMO_SCENARIO_CATALOG)) {
      cards.set(key, getDemoCardState(key, { loading: true }));
    }
    showCatalog({ loading: true });

    let masters;
    try {
      masters = await listMasters();
      if (!Array.isArray(masters)) throw new TypeError("Daftar Master tidak valid.");
    } catch (error) {
      console.error("Daftar Master demo gagal dimuat.", error);
      for (const [key] of definitions) {
        cards.set(key, getDemoCardState(key, { error: error.message }));
      }
      showCatalog({ error: `Snapshot Master gagal dimuat: ${error.message}` });
      return;
    }

    for (const [key, definition] of definitions) {
      try {
        const master = masters.find(item =>
          item.id === definition.masterId && item.code === definition.masterCode
        );
        if (!master || master.status !== "published" || master.category !== definition.masterCategory) {
          const reason = `Master ${definition.masterCode} tidak ditemukan sebagai Master published yang cocok.`;
          const scenario = prepareDemoScenario({ dataset, scenarioKey: key, master: master || null, version: null });
          scenarios.set(key, scenario);
          cards.set(key, getDemoCardState(key, { scenario: { ...scenario, readiness: "not_ready", readiness_reason: reason } }));
          continue;
        }

        const config = await loadMasterConfig(definition.masterId, definition.snapshotVersionId);
        validateRenderer(config);
        const version = {
          id: definition.snapshotVersionId,
          template_id: definition.masterId,
          version_number: definition.snapshotVersionNumber,
          config
        };
        const scenario = prepareDemoScenario({ dataset, scenarioKey: key, master, version });
        scenarios.set(key, scenario);
        cards.set(key, getDemoCardState(key, { scenario }));
      } catch (error) {
        console.error(`Skenario demo ${definition.masterCode} gagal disiapkan.`, error);
        cards.set(key, getDemoCardState(key, { error: error.message }));
      }
    }
    showCatalog();
  }

  root.addEventListener("click", event => {
    const button = event.target.closest("[data-action]");
    if (!button || button.disabled) return;
    const action = button.dataset.action;
    if (action === "retry") {
      void load();
    } else if (action === "back") {
      activeModel = null;
      state.activeTab = "kuesioner";
      render();
    } else if (action === "toggle-report-designer") {
      state.reportDesignerOpen = !state.reportDesignerOpen;
      render();
    } else if (action === "design-save" && activeModel) {
      const scenarioId = activeModel.scenario.scenario_id;
      let current = state.reportDesignConfigs[scenarioId] || createDefaultSurveiAppDesign();
      if (!current.custom || String(current.id).startsWith("builtin-")) {
        current = {
          ...current,
          id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: current.name === "Survei App" ? "Template Institusi" : current.name,
          custom: true
        };
      }
      try {
        const saved = saveDemoReportDesign(current);
        refreshActiveReportDesign(saved);
      } catch (error) {
        console.error("Template desain gagal disimpan.", error);
      }
    } else if (action === "design-duplicate" && activeModel) {
      const scenarioId = activeModel.scenario.scenario_id;
      const current = state.reportDesignConfigs[scenarioId] || createDefaultSurveiAppDesign();
      const duplicated = duplicateDemoReportDesign(current);
      try {
        const saved = saveDemoReportDesign(duplicated);
        refreshActiveReportDesign(saved);
      } catch (error) {
        console.error("Template desain gagal diduplikasi.", error);
      }
    } else if (action === "design-delete" && activeModel) {
      const scenarioId = activeModel.scenario.scenario_id;
      const current = state.reportDesignConfigs[scenarioId];
      if (current?.custom) {
        try {
          deleteDemoReportDesign(current.id);
          refreshActiveReportDesign(createDefaultSurveiAppDesign());
        } catch (error) {
          console.error("Template desain gagal dihapus.", error);
        }
      }
    } else if (action === "design-reset" && activeModel) {
      const scenarioId = activeModel.scenario.scenario_id;
      const current = state.reportDesignConfigs[scenarioId] || createDefaultSurveiAppDesign();
      refreshActiveReportDesign(resetDemoReportDesign(current.id));
    } else if (action === "export-report" && activeModel) {
      downloadReport(activeModel.report);
    } else if (action === "export-report-csv" && activeModel) {
      runDemoExport("csv", button);
    } else if (action === "export-report-pdf" && activeModel) {
      runDemoExport("pdf", button);
    } else if (action === "export-report-xlsx" && activeModel) {
      runDemoExport("xlsx", button);
    } else if (action.startsWith("open:")) {
      const key = action.slice("open:".length);
      const scenario = scenarios.get(key);
      if (!scenario) return;
      try {
        activeModel = createDemoUiModel(scenario, {
          templateType: state.reportTemplateTypes[scenario.scenario_id],
          narrativeEdits: state.reportNarratives[scenario.scenario_id] || {}
        });
        if (!state.reportDesignConfigs[scenario.scenario_id]) {
          const templates = readDemoReportDesignTemplates();
          const defaultDesign = activeModel.report.template.id === "academic"
            ? createAcademicDesign()
            : createProfessionalDesign();
          const stored = templates.find(template => template.id === state.reportDesignConfigs[scenario.scenario_id]?.id);
          state.reportDesignConfigs[scenario.scenario_id] = stored || defaultDesign;
        }
        activeModel.report = applyDemoReportDesign(
          activeModel.report,
          state.reportDesignConfigs[scenario.scenario_id]
        );
        state.reportTemplateTypes[scenario.scenario_id] = activeModel.report.template.id;
        state.activeTab = "kuesioner";
        state.questionId = scenario.master_snapshot.snapshot.questions[0]?.questionId || "";
        render();
      } catch (error) {
        console.error(`UI demo ${key} gagal dibuka.`, error);
        const message = node("p", "demo-message", `Demo gagal dibuka: ${error.message}`);
        message.setAttribute("role", "alert");
        root.prepend(message);
      }
    } else if (action.startsWith("tab:")) {
      const tabId = action.slice("tab:".length);
      if (!DEMO_UI_TABS.some(tab => tab.id === tabId)) return;
      state.activeTab = tabId;
      render();
    }
  });

  root.addEventListener("change", event => {
    if (event.target.dataset.action === "question-select") {
      state.questionId = event.target.value;
      render();
    } else if (event.target.dataset.action === "design-template" && activeModel) {
      const template = readDemoReportDesignTemplates().find(item => item.id === event.target.value);
      if (template) refreshActiveReportDesign(template);
    } else if (event.target.dataset.action === "design-font" && activeModel) {
      const scenarioId = activeModel.scenario.scenario_id;
      const current = state.reportDesignConfigs[scenarioId] || createDefaultSurveiAppDesign();
      refreshActiveReportDesign({
        ...current,
        design: { ...current.design, typography: event.target.value }
      });
    } else if (event.target.dataset.action === "design-cover" && activeModel) {
      const scenarioId = activeModel.scenario.scenario_id;
      const current = state.reportDesignConfigs[scenarioId] || createDefaultSurveiAppDesign();
      refreshActiveReportDesign({
        ...current,
        design: { ...current.design, coverStyle: event.target.value }
      });
    } else if (event.target.dataset.action === "design-base-template" && activeModel) {
      const scenarioId = activeModel.scenario.scenario_id;
      const current = state.reportDesignConfigs[scenarioId] || createDefaultSurveiAppDesign();
      refreshActiveReportDesign({
        ...current,
        baseTemplate: event.target.value
      });
    } else if (event.target.dataset.action === "report-template" && activeModel) {
      state.reportTemplateTypes[activeModel.scenario.scenario_id] = event.target.value;
      activeModel.report = buildDemoReport(activeModel.scenario, activeModel.analysis, {
        templateType: state.reportTemplateTypes[activeModel.scenario.scenario_id],
        narrativeEdits: state.reportNarratives[activeModel.scenario.scenario_id] || {}
      });
      const design = state.reportDesignConfigs[activeModel.scenario.scenario_id];
      if (design) activeModel.report = applyDemoReportDesign(activeModel.report, design);
      render();
    } else if (event.target.dataset.action === "design-logo" && activeModel) {
      const file = event.target.files?.[0];
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) return;
      const reader = new FileReader();
      reader.onload = () => {
        const scenarioId = activeModel.scenario.scenario_id;
        const current = state.reportDesignConfigs[scenarioId] || createDefaultSurveiAppDesign();
        refreshActiveReportDesign({
          ...current,
          identity: { ...current.identity, logoUrl: String(reader.result || "") }
        });
      };
      reader.readAsDataURL(file);
    } else if (event.target.dataset.action === "design-toggle" && activeModel) {
      const scenarioId = activeModel.scenario.scenario_id;
      const current = state.reportDesignConfigs[scenarioId] || createDefaultSurveiAppDesign();
      const field = event.target.dataset.designerField.replace("design.", "");
      refreshActiveReportDesign({
        ...current,
        design: { ...current.design, [field]: event.target.checked }
      });
    } else if (event.target.dataset.action === "design-component" && activeModel) {
      const scenarioId = activeModel.scenario.scenario_id;
      const current = state.reportDesignConfigs[scenarioId] || createDefaultSurveiAppDesign();
      const field = event.target.dataset.designerField;
      refreshActiveReportDesign({
        ...current,
        components: { ...current.components, [field]: event.target.checked }
      });
    }
  });

  root.addEventListener("input", event => {
    if (event.target.dataset.action === "design-name" && activeModel) {
      const scenarioId = activeModel.scenario.scenario_id;
      const current = state.reportDesignConfigs[scenarioId] || createDefaultSurveiAppDesign();
      const next = updateDemoReportDesignValue(current, "name", event.target.value);
      refreshActiveReportDesign(next, { rerender: false });
      return;
    }
    if (event.target.dataset.action === "design-identity" && activeModel) {
      const scenarioId = activeModel.scenario.scenario_id;
      const current = state.reportDesignConfigs[scenarioId] || createDefaultSurveiAppDesign();
      const field = event.target.dataset.designerField.replace("identity.", "");
      const next = updateDemoReportDesignValue(current, `identity.${field}`, event.target.value);
      refreshActiveReportDesign(next, { rerender: false });
      return;
    }
    if (event.target.dataset.action === "design-config" && activeModel) {
      const scenarioId = activeModel.scenario.scenario_id;
      const current = state.reportDesignConfigs[scenarioId] || createDefaultSurveiAppDesign();
      const field = event.target.dataset.designerField.replace("design.", "");
      const next = updateDemoReportDesignValue(current, `design.${field}`, event.target.value);
      refreshActiveReportDesign(next, { rerender: false });
      return;
    }
    const sectionId = event.target.dataset.reportNarrative;
    if (!sectionId || !activeModel) return;
    const scenarioId = activeModel.scenario.scenario_id;
    if (!state.reportNarratives[scenarioId]) state.reportNarratives[scenarioId] = {};
    state.reportNarratives[scenarioId][sectionId] = event.target.value;
    activeModel.report = editDemoReportNarrative(activeModel.report, sectionId, event.target.value);
    activeModel.scenario.report_output = activeModel.report;
  });

  void load();
  return { reload: load };
}

if (typeof document !== "undefined") {
  const root = document.getElementById("demo-app");
  if (root) mountDemoUI(root);
}
