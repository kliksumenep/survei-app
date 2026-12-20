export const DEMO_REPORT_DESIGNER_VERSION = "1.0.0";
export const DEMO_REPORT_DESIGN_STORAGE_KEY = "survei-app-demo-report-designs:v1";
export const DEMO_PROJECT_REPORT_DESIGN_STORAGE_KEY = "survei-app-project-report-designs:v1";
export const SURVEI_APP_REPORT_PRIMARY = "#176B55";
export const SURVEI_APP_REPORT_ACCENT = "#E7F5EF";

export const DEMO_REPORT_DESIGN_FONTS = Object.freeze({
  JAKARTA: "Plus Jakarta Sans",
  SERIF: "Georgia",
  SANS: "Arial"
});

export const DEMO_REPORT_COMPONENTS = Object.freeze([
  "cover",
  "executive_summary",
  "methodology",
  "respondent_profile",
  "tables",
  "charts",
  "analysis",
  "conclusion",
  "recommendations",
  "limitations",
  "appendices"
]);

const REQUIRED_COMPONENTS = new Set([
  "methodology",
  "conclusion",
  "recommendations",
  "limitations"
]);

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function normalizeHex(value, fallback) {
  return /^#[0-9a-f]{6}$/i.test(String(value || "")) ? String(value).toUpperCase() : fallback;
}

function normalizeReportColor(value, legacyValue, currentValue) {
  return /^#[0-9a-f]{6}$/i.test(String(value || "")) &&
    String(value).toUpperCase() === legacyValue
    ? currentValue
    : normalizeHex(value, currentValue);
}

export function createDefaultSurveiAppDesign() {
  return {
    id: "builtin-survei-app",
    name: "Survei App",
    custom: false,
    baseTemplate: "professional",
    identity: {
      logoUrl: "",
      institutionName: "Survei App",
      address: "",
      website: "",
      contact: "",
      authorName: "",
      authorPosition: ""
    },
    design: {
      primaryColor: SURVEI_APP_REPORT_PRIMARY,
      accentColor: SURVEI_APP_REPORT_ACCENT,
      typography: DEMO_REPORT_DESIGN_FONTS.JAKARTA,
      coverStyle: "centered",
      header: true,
      footer: true,
      pageNumbers: true,
      confidentialityLabel: false,
      confidentialityText: "RAHASIA"
    },
    components: Object.freeze({
      cover: true,
      executive_summary: true,
      methodology: true,
      respondent_profile: true,
      tables: true,
      charts: true,
      analysis: true,
      conclusion: true,
      recommendations: true,
      limitations: true,
      appendices: false
    })
  };
}

export function createAcademicDesign() {
  const design = createDefaultSurveiAppDesign();
  return {
    ...design,
    id: "builtin-academic",
    name: "Akademik",
    baseTemplate: "academic",
    identity: { ...design.identity, institutionName: "Survei App" },
    components: { ...design.components, executive_summary: false, appendices: true }
  };
}

export function createProfessionalDesign() {
  const design = createDefaultSurveiAppDesign();
  return {
    ...design,
    id: "builtin-professional",
    name: "Profesional",
    baseTemplate: "professional"
  };
}

export function getBuiltInReportDesigns() {
  return Object.freeze([
    Object.freeze(createDefaultSurveiAppDesign()),
    Object.freeze(createAcademicDesign()),
    Object.freeze(createProfessionalDesign())
  ]);
}

export function normalizeDemoReportDesign(value) {
  if (!isRecord(value)) throw new TypeError("Konfigurasi desain laporan tidak valid.");
  if (typeof value.name !== "string" || !value.name.trim()) {
    throw new TypeError("Nama template laporan wajib diisi.");
  }
  if (value.name.trim().length > 80) throw new TypeError("Nama template maksimal 80 karakter.");
  if (!["academic", "professional"].includes(value.baseTemplate)) {
    throw new TypeError("Template dasar laporan tidak valid.");
  }

  const defaults = createDefaultSurveiAppDesign();
  const identity = isRecord(value.identity) ? value.identity : {};
  const design = isRecord(value.design) ? value.design : {};
  const components = isRecord(value.components) ? value.components : {};
  const normalizedComponents = {};
  DEMO_REPORT_COMPONENTS.forEach(id => {
    normalizedComponents[id] = REQUIRED_COMPONENTS.has(id)
      ? true
      : typeof components[id] === "boolean" ? components[id] : defaults.components[id];
  });
  normalizedComponents.methodology = true;
  normalizedComponents.conclusion = true;
  normalizedComponents.recommendations = true;
  normalizedComponents.limitations = true;

  return {
    ...defaults,
    ...clone(value),
    id: typeof value.id === "string" && value.id ? value.id : `custom-${Date.now()}`,
    name: value.name.trim(),
    custom: Boolean(value.custom),
    baseTemplate: value.baseTemplate,
    identity: {
      logoUrl: typeof identity.logoUrl === "string" ? identity.logoUrl : "",
      institutionName: typeof identity.institutionName === "string" ? identity.institutionName.slice(0, 120) : "Survei App",
      address: typeof identity.address === "string" ? identity.address.slice(0, 240) : "",
      website: typeof identity.website === "string" ? identity.website.slice(0, 240) : "",
      contact: typeof identity.contact === "string" ? identity.contact.slice(0, 240) : "",
      authorName: typeof identity.authorName === "string" ? identity.authorName.slice(0, 120) : "",
      authorPosition: typeof identity.authorPosition === "string" ? identity.authorPosition.slice(0, 120) : ""
    },
    design: {
      primaryColor: normalizeReportColor(design.primaryColor, "#152D50", SURVEI_APP_REPORT_PRIMARY),
      accentColor: normalizeReportColor(design.accentColor, "#16A6C5", SURVEI_APP_REPORT_ACCENT),
      typography: Object.values(DEMO_REPORT_DESIGN_FONTS).includes(design.typography)
        ? design.typography
        : DEMO_REPORT_DESIGN_FONTS.JAKARTA,
      coverStyle: ["centered", "left"].includes(design.coverStyle) ? design.coverStyle : "centered",
      header: typeof design.header === "boolean" ? design.header : true,
      footer: typeof design.footer === "boolean" ? design.footer : true,
      pageNumbers: typeof design.pageNumbers === "boolean" ? design.pageNumbers : true,
      confidentialityLabel: typeof design.confidentialityLabel === "boolean" ? design.confidentialityLabel : false,
      confidentialityText: typeof design.confidentialityText === "string"
        ? design.confidentialityText.slice(0, 80)
        : "RAHASIA"
    },
    components: normalizedComponents
  };
}

export function readDemoReportDesignTemplates(storage = globalThis.localStorage) {
  if (!storage) return getBuiltInReportDesigns();
  try {
    const raw = storage.getItem(DEMO_REPORT_DESIGN_STORAGE_KEY);
    if (!raw) return getBuiltInReportDesigns();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return getBuiltInReportDesigns();
    const customs = parsed.map(template => normalizeDemoReportDesign(template))
      .filter(template => template.custom && !template.id.startsWith("builtin-"));
    return Object.freeze([...getBuiltInReportDesigns(), ...customs]);
  } catch (error) {
    console.warn("Template desain demo tidak dapat dibaca.", error);
    return getBuiltInReportDesigns();
  }
}

export function persistDemoReportDesignTemplates(templates, storage = globalThis.localStorage) {
  if (!storage) throw new Error("Penyimpanan template lokal tidak tersedia.");
  if (!Array.isArray(templates)) throw new TypeError("Daftar template tidak valid.");
  const customs = templates
    .map(template => normalizeDemoReportDesign(template))
    .filter(template => template.custom && !template.id.startsWith("builtin-"));
  storage.setItem(DEMO_REPORT_DESIGN_STORAGE_KEY, JSON.stringify(customs));
  return customs;
}

export function saveDemoReportDesign(template, storage = globalThis.localStorage) {
  const normalized = normalizeDemoReportDesign({ ...template, custom: true });
  const templates = readDemoReportDesignTemplates(storage);
  if (normalized.id.startsWith("builtin-")) throw new TypeError("Template bawaan tidak dapat ditimpa.");
  const customTemplates = templates.filter(item => item.custom);
  const index = customTemplates.findIndex(item => item.id === normalized.id);
  if (index >= 0) customTemplates[index] = normalized;
  else customTemplates.push(normalized);
  persistDemoReportDesignTemplates([...getBuiltInReportDesigns(), ...customTemplates], storage);
  return normalized;
}

export function duplicateDemoReportDesign(template) {
  const normalized = normalizeDemoReportDesign(template);
  return normalizeDemoReportDesign({
    ...normalized,
    id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: `${normalized.name} (Salinan)`,
    custom: true
  });
}

export function deleteDemoReportDesign(templateId, storage = globalThis.localStorage) {
  if (String(templateId).startsWith("builtin-")) throw new TypeError("Template bawaan tidak dapat dihapus.");
  const customTemplates = readDemoReportDesignTemplates(storage).filter(item => item.custom && item.id !== templateId);
  persistDemoReportDesignTemplates([...getBuiltInReportDesigns(), ...customTemplates], storage);
  return true;
}

export function resetDemoReportDesign(templateId) {
  const builtIns = getBuiltInReportDesigns();
  const found = builtIns.find(template => template.id === templateId);
  return found ? clone(found) : clone(createDefaultSurveiAppDesign());
}

export function readProjectReportDesign(projectId, storage = globalThis.localStorage) {
  if (!storage) return null;
  if (typeof projectId !== "string" || !projectId.trim()) {
    throw new TypeError("ID proyek untuk desain laporan tidak valid.");
  }
  try {
    const raw = storage.getItem(DEMO_PROJECT_REPORT_DESIGN_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!isRecord(parsed) || !isRecord(parsed[projectId])) return null;
    const design = normalizeDemoReportDesign(parsed[projectId]);
    if (!design.custom) return null;
    return design;
  } catch (error) {
    console.warn("Desain laporan proyek tidak dapat dibaca.", error);
    return null;
  }
}

export function saveProjectReportDesign(projectId, design, storage = globalThis.localStorage) {
  if (!storage) throw new Error("Penyimpanan desain lokal tidak tersedia.");
  if (typeof projectId !== "string" || !projectId.trim()) {
    throw new TypeError("ID proyek untuk desain laporan tidak valid.");
  }
  const normalized = normalizeDemoReportDesign({ ...design, custom: true });
  let projects = {};
  try {
    const raw = storage.getItem(DEMO_PROJECT_REPORT_DESIGN_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    if (isRecord(parsed)) projects = parsed;
  } catch (error) {
    console.warn("Penyimpanan desain proyek lama tidak dapat dibaca; data baru akan ditulis.", error);
  }
  storage.setItem(DEMO_PROJECT_REPORT_DESIGN_STORAGE_KEY, JSON.stringify({
    ...projects,
    [projectId]: normalized
  }));
  return normalized;
}

export function resetProjectReportDesign(projectId, storage = globalThis.localStorage) {
  if (!storage) throw new Error("Penyimpanan desain lokal tidak tersedia.");
  if (typeof projectId !== "string" || !projectId.trim()) {
    throw new TypeError("ID proyek untuk desain laporan tidak valid.");
  }
  let projects = {};
  try {
    const raw = storage.getItem(DEMO_PROJECT_REPORT_DESIGN_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    if (isRecord(parsed)) projects = parsed;
  } catch (error) {
    projects = {};
  }
  if (Object.prototype.hasOwnProperty.call(projects, projectId)) {
    const next = { ...projects };
    delete next[projectId];
    if (Object.keys(next).length) {
      storage.setItem(DEMO_PROJECT_REPORT_DESIGN_STORAGE_KEY, JSON.stringify(next));
    } else {
      storage.removeItem(DEMO_PROJECT_REPORT_DESIGN_STORAGE_KEY);
    }
  }
  return true;
}

export function updateDemoReportDesignValue(design, field, value) {
  const normalized = normalizeDemoReportDesign(design);
  if (field === "name") {
    return { ...normalized, name: value };
  }
  const parts = String(field).split(".");
  if (parts.length !== 2 || !["identity", "design"].includes(parts[0])) {
    throw new TypeError(`Field desain tidak dikenal: ${field}.`);
  }
  return normalizeDemoReportDesign({
    ...normalized,
    [parts[0]]: {
      ...normalized[parts[0]],
      [parts[1]]: value
    }
  });
}

export function applyDemoReportDesign(report, design) {
  if (!isRecord(report) || !Array.isArray(report.sections)) {
    throw new TypeError("Dokumen laporan tidak valid untuk Report Designer.");
  }
  const normalized = normalizeDemoReportDesign(design);
  const components = normalized.components;
  const hiddenIds = new Set();

  if (!components.cover) hiddenIds.add("cover");
  if (!components.executive_summary) {
    hiddenIds.add("executive_summary");
  }
  if (!components.methodology) hiddenIds.add("methodology");
  if (!components.respondent_profile) hiddenIds.add("respondent_profile");
  if (!components.analysis) {
    hiddenIds.add("interpretation");
  }
  if (!components.conclusion) hiddenIds.add("conclusion");
  if (!components.recommendations) hiddenIds.add("recommendations");
  if (!components.limitations) hiddenIds.add("limitations");
  if (!components.appendices) hiddenIds.add("appendices");
  if (!components.executive_summary) {
    hiddenIds.add("key_findings");
  }

  const visibleSections = report.sections.filter(section => !hiddenIds.has(section.id));
  return {
    ...report,
    sections: visibleSections,
    designer: clone(normalized),
    question_statistics: clone(report.question_statistics),
    cross_tabs: clone(report.cross_tabs),
    findings: clone(report.findings),
    recommendations: clone(report.recommendations)
  };
}
