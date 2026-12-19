import {
  DEMO_DATA_SOURCE,
  DEMO_DATASET_STATUS,
  DEMO_DISCLAIMER,
  DEMO_BADGE_LABEL
} from "./demo-dataset.js";

export const DEMO_EXPORT_ENGINE_VERSION = "1.0.0";

const DEFAULT_PRIMARY = "#152D50";
const DEFAULT_ACCENT = "#16A6C5";


function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function sanitizeFilenamePart(value) {
  return String(value || "laporan")
    .normalize("NFKD")
    .replace(/[^\w.-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase() || "laporan";
}

function answerText(value) {
  if (Array.isArray(value)) return value.join("; ");
  if (isRecord(value)) return Object.entries(value).map(([key, item]) => `${key}: ${item}`).join("; ");
  if (value === null || value === undefined || value === "") return "";
  return String(value);
}

function validateDemoExportData(report, scenario, analysis) {
  if (!isRecord(report) || !Array.isArray(report.sections)) {
    throw new TypeError("Export Engine hanya menerima laporan demo dengan disclaimer lengkap.");
  }
  const isDemo = report.data_source === DEMO_DATA_SOURCE &&
    report.data_status === DEMO_DATASET_STATUS;
  const isReal = report.data_source === "real" &&
    report.data_status === "REAL_SURVEY";
  if (!isDemo && !isReal) {
    throw new TypeError("Export Engine hanya menerima laporan demo atau survei nyata yang sah.");
  }
  if (!report.presentation?.disclaimer) {
    throw new TypeError("Laporan ekspor harus menyertakan disclaimer.");
  }
  if (isDemo && report.sections.some(section => section.disclaimer !== DEMO_DISCLAIMER)) {
    throw new TypeError("Setiap bagian laporan ekspor demo harus menyertakan disclaimer.");
  }
  if (isReal && report.sections.some(section => !section.disclaimer)) {
    throw new TypeError("Setiap bagian laporan ekspor nyata harus menyertakan disclaimer.");
  }
  if (isReal) {
    if (!isRecord(scenario) ||
        typeof scenario.id !== "string" ||
        !Array.isArray(scenario.realResponses)) {
      throw new TypeError("Export Engine memerlukan proyek produksi dan respons nyata yang sah.");
    }
    if (!isRecord(analysis) ||
        analysis.response_count !== scenario.realResponses.length ||
        !Array.isArray(analysis.questions)) {
      throw new TypeError("Export Engine memerlukan model analisis produksi yang cocok.");
    }
    if (!Array.isArray(report.source_response_ids) ||
        report.source_response_ids.length !== scenario.realResponses.length ||
        report.source_response_ids.some(id => !scenario.realResponses.some(response => response.id === id))) {
      throw new TypeError("Sumber respons laporan tidak cocok dengan respons produksi.");
    }
    if (scenario.realResponses.some(response => response?.data_source === DEMO_DATA_SOURCE ||
        response?.data_status === DEMO_DATASET_STATUS)) {
      throw new TypeError("Ekspor tidak boleh mencampur respons nyata dengan data demo.");
    }
    return true;
  }
  if (!isRecord(scenario) ||
      scenario.readiness !== "ready" ||
      scenario.data_source !== DEMO_DATA_SOURCE ||
      scenario.data_status !== DEMO_DATASET_STATUS ||
      !Array.isArray(scenario.synthetic_responses)) {
    throw new TypeError("Export Engine memerlukan skenario respons sintetis yang siap.");
  }
  if (!isRecord(analysis) ||
      analysis.scenario_id !== scenario.scenario_id ||
      analysis.data_source !== DEMO_DATA_SOURCE ||
      analysis.data_status !== DEMO_DATASET_STATUS ||
      analysis.response_count !== scenario.synthetic_responses.length ||
      !Array.isArray(analysis.computed_from_response_ids) ||
      !Array.isArray(analysis.questions)) {
    throw new TypeError("Export Engine memerlukan model analisis demo yang cocok.");
  }
  const responseIds = scenario.synthetic_responses.map(response => response.synthetic_response_id);
  if (!Array.isArray(report.source_response_ids) ||
      report.source_response_ids.length !== responseIds.length ||
      report.source_response_ids.some(id => !responseIds.includes(id))) {
    throw new TypeError("Sumber respons laporan tidak cocok dengan respons sintetis skenario.");
  }
  if (scenario.synthetic_responses.some(response =>
      response.data_source !== DEMO_DATA_SOURCE ||
      response.data_status !== DEMO_DATASET_STATUS)) {
    throw new TypeError("Ekspor tidak boleh mencampur respons sintetis dengan data nyata.");
  }
  return true;
}

export function getDemoExportFilename(report, format) {
  const extensions = Object.freeze({ pdf: "pdf", xlsx: "xlsx", csv: "csv" });
  if (!isRecord(report)) {
    throw new TypeError("Penamaan file hanya menerima laporan demo atau nyata.");
  }
  const isDemo = report.data_source === DEMO_DATA_SOURCE &&
    report.data_status === DEMO_DATASET_STATUS;
  const isReal = report.data_source === "real" &&
    report.data_status === "REAL_SURVEY";
  if (!isDemo && !isReal) {
    throw new TypeError("Penamaan file hanya menerima laporan demo atau nyata.");
  }
  const extension = extensions[format];
  if (!extension) throw new TypeError(`Format ekspor tidak dikenal: ${format}.`);
  return `survei-app-${sanitizeFilenamePart(report.scenario_id)}-${sanitizeFilenamePart(report.template?.id)}-laporan.${extension}`;
}

function getScriptGlobal(globalObject, name) {
  return globalObject?.[name] || null;
}

function pdfLogoFormat(dataUrl) {
  if (!/^data:image\/(png|jpeg|jpg)/i.test(String(dataUrl))) return null;
  return /^data:image\/png/i.test(String(dataUrl)) ? "PNG" : "JPEG";
}

async function convertSvgLogoToPng(dataUrl) {
  if (typeof globalThis.document !== "object" ||
      typeof globalThis.Image !== "function" ||
      typeof globalThis.document.createElement !== "function") {
    throw new TypeError("Konversi SVG memerlukan browser dengan dukungan canvas.");
  }
  return await new Promise((resolve, reject) => {
    const image = new globalThis.Image();
    image.onload = () => {
      try {
        const naturalWidth = image.naturalWidth || 1;
        const naturalHeight = image.naturalHeight || 1;
        const maxSize = 512;
        const scale = Math.min(maxSize / naturalWidth, maxSize / naturalHeight, 1);
        const canvas = globalThis.document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(naturalHeight * scale));
        const context = canvas.getContext("2d");
        if (!context) throw new TypeError("Canvas untuk logo tidak tersedia.");
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/png"));
      } catch (error) {
        reject(error);
      }
    };
    image.onerror = () => reject(new TypeError("Logo SVG tidak dapat dimuat."));
    image.src = dataUrl;
  });
}

export async function prepareDemoPdfLogo(dataUrl) {
  const source = typeof dataUrl === "string" ? dataUrl.trim() : "";
  if (!source) return null;
  const directFormat = pdfLogoFormat(source);
  if (directFormat) return { dataUrl: source, format: directFormat };
  if (/^data:image\/svg/i.test(source)) {
    try {
      return { dataUrl: await convertSvgLogoToPng(source), format: "PNG" };
    } catch (error) {
      return null;
    }
  }
  return null;
}

export function getDemoPdfLogoSize(width, height, maxWidth = 26, maxHeight = 20) {
  const safeWidth = Number.isFinite(Number(width)) && Number(width) > 0 ? Number(width) : 1;
  const safeHeight = Number.isFinite(Number(height)) && Number(height) > 0 ? Number(height) : 1;
  const scale = Math.min(maxWidth / safeWidth, maxHeight / safeHeight);
  return { width: safeWidth * scale, height: safeHeight * scale };
}

export function getDemoPdfAppendicesItems(report) {
  if (!isRecord(report) || !Array.isArray(report.sections)) return [];
  const appendices = report.sections.find(section => section.id === "appendices");
  const content = appendices?.content;
  if (!isRecord(content)) return [];

  const items = [];
  if (content.master_template_id || content.master_snapshot_version_id) {
    items.push(
      `Master / snapshot: ${content.master_template_id || "-"} / ${content.master_snapshot_version_id || "-"}`
    );
  }
  if (Array.isArray(content.questions)) {
    content.questions.forEach((question, index) => {
      items.push(
        `${index + 1}. ${question.title || "Pertanyaan tanpa judul"} (${question.type || "tipe tidak tersedia"})`
      );
    });
  }
  return items;
}

export function loadDemoExportLibraries(globalObject = globalThis) {
  if (typeof globalObject.document?.createElement !== "function") {
    return Promise.reject(new Error("Library ekspor browser tidak tersedia di lingkungan ini."));
  }

  const documentRef = globalObject.document;
  const base = "assets/vendor/report/";
  const definitions = [
    ["jspdf", `${base}jspdf.umd.min.js`],
    ["jspdf-autotable", `${base}jspdf.plugin.autotable.min.js`],
    ["exceljs", `${base}exceljs.min.js`]
  ];

  function loadScript(definition) {
    const [globalName, src] = definition;
    if (globalName === "jspdf" && (globalObject.jspdf?.jsPDF || globalObject.jsPDF)) {
      return Promise.resolve();
    }
    if (globalName === "exceljs" && globalObject.ExcelJS) return Promise.resolve();

    return new Promise((resolve, reject) => {
      const existing = documentRef.querySelector(`script[data-demo-report-library="${globalName}"]`);
      if (existing) {
        if (existing.dataset.loaded === "true") {
          resolve();
          return;
        }
        existing.addEventListener("load", () => resolve(), { once: true });
        existing.addEventListener("error", () => reject(new Error(`Gagal memuat library ekspor ${globalName}.`)), { once: true });
        return;
      }
      const script = documentRef.createElement("script");
      script.src = src;
      script.async = false;
      script.dataset.demoReportLibrary = globalName;
      script.addEventListener("load", () => {
        script.dataset.loaded = "true";
        resolve();
      }, { once: true });
      script.addEventListener("error", () => {
        reject(new Error(`Gagal memuat library ekspor ${globalName}. Periksa berkas vendor report.`));
      }, { once: true });
      documentRef.head.appendChild(script);
    });
  }

  return definitions.reduce((promise, definition) => promise.then(() => loadScript(definition)), Promise.resolve())
    .then(() => {
      const jsPDF = globalObject.jspdf?.jsPDF || globalObject.jsPDF;
      const ExcelJS = globalObject.ExcelJS;
      if (typeof jsPDF !== "function") throw new Error("Library jsPDF gagal dimuat.");
      if (!ExcelJS?.Workbook) throw new Error("Library ExcelJS gagal dimuat.");
      return { jsPDF, ExcelJS };
    });
}

function csvEscape(value) {
  const text = value === null || value === undefined ? "" : String(value);
  return /[",;\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function createDemoCsv(report, scenario, analysis) {
  validateDemoExportData(report, scenario, analysis);
  const isReal = report.data_source === "real";
  if (isReal) {
    const questions = Array.from(new Map(
      (scenario.realResponses || []).flatMap(response =>
        Array.isArray(response.snapshot?.questions)
          ? response.snapshot.questions.map(question => [
              question.questionId || question.id || question.key,
              question
            ])
          : []
      )
    ).values());
    const headers = [
      "Template",
      "Institusi",
      "Penyusun",
      "ID Respons",
      "Waktu Pengiriman",
      "Versi Survei",
      "Sumber Data",
      "Status Data",
      "Disclaimer",
      ...questions.map(question => question.title || question.questionId)
    ];
    const rows = (scenario.realResponses || []).map(response => [
      report.template?.label || "",
      report.designer?.identity?.institutionName || "",
      report.designer?.identity?.authorName || "",
      response.id,
      response.submitted_at || "",
      response.version_number ? `Versi ${response.version_number}` : "",
      report.data_source,
      report.data_status,
      report.presentation?.disclaimer || "",
      ...questions.map(question => answerText(
        response.answers?.[question.questionId || question.id || question.key]
      ))
    ]);
    const csv = [
      headers.map(csvEscape).join(","),
      ...rows.map(row => row.map(csvEscape).join(","))
    ].join("\r\n");
    return {
      data: `\ufeff${csv}`,
      filename: getDemoExportFilename(report, "csv"),
      mimeType: "text/csv;charset=utf-8"
    };
  }
  if (!scenario.master_snapshot?.snapshot?.questions) {
    throw new TypeError("Daftar pertanyaan tidak tersedia untuk ekspor CSV.");
  }

  const questions = scenario.master_snapshot.snapshot.questions;
  const headers = [
    "Template",
    "Institusi",
    "Penyusun",
    "ID Respons",
    "ID Responden",
    "Sumber Data",
    "Status Data",
    "Disclaimer",
    ...questions.map(question => question.title)
  ];
  const rows = scenario.synthetic_responses.map(response => [
    report.designer?.name || report.template?.label || "",
    report.designer?.identity?.institutionName || "Survei App",
    report.designer?.identity?.authorName || "",
    response.synthetic_response_id,
    response.respondent_id,
    response.data_source,
    response.data_status,
    DEMO_DISCLAIMER,
    ...questions.map(question => answerText(response.answers?.[question.questionId]))
  ]);
  const csv = [
    headers.map(csvEscape).join(","),
    ...rows.map(row => row.map(csvEscape).join(","))
  ].join("\r\n");

  return {
    data: `\ufeff${csv}`,
    filename: getDemoExportFilename(report, "csv"),
    mimeType: "text/csv;charset=utf-8"
  };
}

export async function createDemoXlsx(report, scenario, analysis, options = {}) {
  validateDemoExportData(report, scenario, analysis);
  const ExcelJS = options.ExcelJS || getScriptGlobal(globalThis, "ExcelJS");
  if (!ExcelJS?.Workbook) throw new Error("Library ExcelJS belum dimuat. Jalankan vendor atau muat library report.");

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Survei App";
  workbook.title = report.title;
  workbook.subject = "Laporan data simulasi";
  workbook.description = DEMO_DISCLAIMER;
  if (report.data_source === "real") {
    workbook.description = report.presentation?.disclaimer || "";
    const headerFill = "FF152D50";
    const realRows = scenario.realResponses || [];
    const questions = [];
    const questionMap = new Map();
    realRows.forEach(response => {
      (Array.isArray(response.snapshot?.questions) ? response.snapshot.questions : []).forEach(question => {
        const id = question.questionId || question.id || question.key;
        if (id && !questionMap.has(id)) {
          questionMap.set(id, question);
          questions.push(question);
        }
      });
    });

    const summary = workbook.addWorksheet("Ringkasan");
    summary.columns = [
      { header: "Identitas", key: "identity", width: 28 },
      { header: "Nilai", key: "value", width: 70 }
    ];
    [
      ["Judul", report.title],
      ["Institusi", report.designer?.identity?.institutionName || ""],
      ["Penyusun", report.designer?.identity?.authorName || ""],
      ["Jabatan", report.designer?.identity?.authorPosition || ""],
      ["Template", report.template?.label || ""],
      ["Jumlah respons", report.response_count],
      ["Sumber data", report.data_source],
      ["Status data", report.data_status],
      ["Disclaimer", report.presentation?.disclaimer || ""]
    ].forEach(row => summary.addRow({ identity: row[0], value: row[1] }));
    summary.getRow(1).eachCell(cell => {
      cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: headerFill } };
    });

    const stats = workbook.addWorksheet("Statistik");
    stats.columns = [
      { header: "Pertanyaan", key: "question", width: 44 },
      { header: "Tipe", key: "type", width: 16 },
      { header: "Jawaban valid", key: "valid", width: 16 },
      { header: "Statistik", key: "statistics", width: 60 }
    ];
    (analysis.questions || []).forEach(question => stats.addRow({
      question: question.title,
      type: question.type,
      valid: question.valid_response_count,
      statistics: question.descriptive_statistics
        ? JSON.stringify(question.descriptive_statistics)
        : ""
    }));
    stats.getRow(1).eachCell(cell => {
      cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: headerFill } };
    });

    const distribution = workbook.addWorksheet("Distribusi jawaban");
    distribution.columns = [
      { header: "Pertanyaan", key: "question", width: 44 },
      { header: "Nilai / Opsi", key: "value", width: 34 },
      { header: "Jumlah", key: "count", width: 12 },
      { header: "Persentase", key: "percentage", width: 14 }
    ];
    (analysis.questions || []).forEach(question => {
      if (question.distribution?.length) {
        question.distribution.forEach(item => distribution.addRow({
          question: question.title,
          value: item.value,
          count: item.count,
          percentage: Number(item.percentage) / 100
        }));
      }
    });
    distribution.getRow(1).eachCell(cell => {
      cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: headerFill } };
    });
    distribution.getColumn(4).numFmt = "0.00%";

    const profile = workbook.addWorksheet("Profil responden");
    profile.columns = [
      { header: "Keterangan", key: "label", width: 28 },
      { header: "Nilai", key: "value", width: 70 }
    ];
    profile.addRow({ label: "Status profil", value: "Profil tambahan tidak tersedia pada respons produksi saat ini." });
    profile.getRow(1).eachCell(cell => {
      cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: headerFill } };
    });

    const responses = workbook.addWorksheet("Data respons");
    responses.columns = [
      { header: "ID Respons", key: "response_id", width: 38 },
      { header: "Waktu Pengiriman", key: "submitted_at", width: 24 },
      { header: "Versi Survei", key: "version", width: 16 },
      ...questions.map(question => ({
        header: question.title || question.questionId,
        key: question.questionId || question.id || question.key,
        width: 28
      }))
    ];
    realRows.forEach(response => responses.addRow({
      response_id: response.id,
      submitted_at: response.submitted_at,
      version: response.version_number,
      ...Object.fromEntries(questions.map(question => [
        question.questionId || question.id || question.key,
        answerText(response.answers?.[question.questionId || question.id || question.key])
      ]))
    }));
    responses.getRow(1).eachCell(cell => {
      cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF16A6C5" } };
    });

    const buffer = await workbook.xlsx.writeBuffer();
    return {
      data: buffer,
      filename: getDemoExportFilename(report, "xlsx"),
      mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    };
  }
  const design = report.designer;
  const primary = design?.design?.primaryColor || "#152D50";
  const accent = design?.design?.accentColor || "#16A6C5";

  function addTitleSheet(name, lines) {
    const sheet = workbook.addWorksheet(name);
    sheet.getColumn(1).width = 28;
    sheet.getColumn(2).width = 70;
    lines.forEach((line, index) => {
      const row = sheet.addRow(Array.isArray(line) ? line : [line]);
      if (index === 0) {
        row.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 16 };
        row.fill = { type: "pattern", pattern: "solid", fgColor: { argb: `FF${primary.replace("#", "")}` } };
        row.height = 28;
      }
    });
    sheet.addRow([]);
    sheet.addRow(["Disclaimer", DEMO_DISCLAIMER]).font = { italic: true };
    return sheet;
  }

  addTitleSheet("Ringkasan", [
    [design?.identity?.institutionName || "Survei App", report.title],
    ["Penyusun", design?.identity?.authorName || ""],
    ["Jabatan", design?.identity?.authorPosition || ""],
    ["Template", report.template?.label || report.template?.id || ""],
    ["Tanggal laporan", report.metadata?.report_date || ""],
    ["Jumlah respons", report.response_count],
    ["Sumber data", report.data_source],
    ["Status data", report.data_status]
  ]);

  const summary = workbook.getWorksheet("Ringkasan");
  summary.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" }, size: 14 };
  summary.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF152D50" } };
  summary.getRow(1).height = 28;

  const distributionSheet = workbook.addWorksheet("Distribusi jawaban");
  distributionSheet.columns = [
    { header: "Pertanyaan", key: "question", width: 44 },
    { header: "Nilai / Opsi", key: "value", width: 34 },
    { header: "Jumlah", key: "count", width: 12 },
    { header: "Persentase", key: "percentage", width: 14 }
  ];
  analysis.questions.forEach(question => {
    if (question.distribution?.length) {
      question.distribution.forEach(item => distributionSheet.addRow({
        question: question.title,
        value: item.value,
        count: item.count,
        percentage: Number(item.percentage) / 100
      }));
    } else if (Array.isArray(question.rows)) {
      question.rows.forEach(row => row.distribution.forEach(item => distributionSheet.addRow({
        question: `${question.title} - ${row.label}`,
        value: item.value,
        count: item.count,
        percentage: Number(item.percentage) / 100
      })));
    }
  });
  distributionSheet.getRow(1).eachCell(cell => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF152D50" } };
  });
  distributionSheet.getColumn(4).numFmt = "0.00%";
  distributionSheet.addRow([]);
  distributionSheet.addRow(["Disclaimer", DEMO_DISCLAIMER]);

  const statsSheet = workbook.addWorksheet("Statistik");
  statsSheet.columns = [
    { header: "Pertanyaan", key: "question", width: 44 },
    { header: "Tipe", key: "type", width: 16 },
    { header: "Jawaban valid", key: "valid", width: 16 },
    { header: "Ringkasan", key: "summary", width: 70 }
  ];
  analysis.questions.forEach(question => {
    statsSheet.addRow({
      question: question.title,
      type: question.type,
      valid: question.valid_response_count,
      summary: question.descriptive_statistics
        ? JSON.stringify(question.descriptive_statistics)
        : ""
    });
  });
  statsSheet.getRow(1).eachCell(cell => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF152D50" } };
  });
  statsSheet.addRow([]);
  statsSheet.addRow(["Disclaimer", DEMO_DISCLAIMER]);

  const profileSheet = workbook.addWorksheet("Profil responden");
  profileSheet.columns = [
    { header: "Profil", key: "profile", width: 28 },
    { header: "Nilai", key: "value", width: 28 },
    { header: "Jumlah", key: "count", width: 12 },
    { header: "Persentase", key: "percentage", width: 14 }
  ];
  analysis.profile_distributions?.forEach(profile => {
    profile.distribution.forEach(item => profileSheet.addRow({
      profile: profile.label,
      value: item.value,
      count: item.count,
      percentage: Number(item.percentage) / 100
    }));
  });
  profileSheet.getRow(1).eachCell(cell => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF152D50" } };
  });
  profileSheet.getColumn(4).numFmt = "0.00%";
  profileSheet.addRow([]);
  profileSheet.addRow(["Disclaimer", DEMO_DISCLAIMER]);

  const responseSheet = workbook.addWorksheet("Data respons");
  const questions = scenario.master_snapshot.snapshot.questions;
  responseSheet.columns = [
    { header: "ID Respons", key: "response_id", width: 38 },
    { header: "ID Responden", key: "respondent_id", width: 24 },
    ...questions.map(question => ({ header: question.title, key: question.questionId, width: 28 }))
  ];
  scenario.synthetic_responses.forEach(response => {
    responseSheet.addRow({
      response_id: response.synthetic_response_id,
      respondent_id: response.respondent_id,
      ...Object.fromEntries(questions.map(question => [
        question.questionId,
        answerText(response.answers?.[question.questionId])
      ]))
    });
  });
  responseSheet.getRow(1).eachCell(cell => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF16A6C5" } };
  });
  responseSheet.addRow([]);
  responseSheet.addRow(["Disclaimer", DEMO_DISCLAIMER]);

  const buffer = await workbook.xlsx.writeBuffer();
  return {
    data: buffer,
    filename: getDemoExportFilename(report, "xlsx"),
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  };
}

export async function createDemoPdf(report, scenario, analysis, options = {}) {
  validateDemoExportData(report, scenario, analysis);
  let jsPDF = options.jsPDF;
  let autoTable = options.autoTable;
  if (!jsPDF) {
    jsPDF = getScriptGlobal(globalThis, "jspdf")?.jsPDF || getScriptGlobal(globalThis, "jsPDF");
  }
  if (typeof jsPDF !== "function") throw new Error("Library jsPDF belum dimuat. Jalankan vendor atau muat library report.");

  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
  doc.setProperties({
    title: report.title,
    subject: "Laporan data simulasi",
    author: "Survei App"
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  let cursorY = 24;
  const design = report.designer;
  const identity = design?.identity || {};
  const designConfig = design?.design || {};
  const exportDisclaimer = report.presentation?.disclaimer ||
    (report.data_source === "real" ? "LAPORAN SURVEI NYATA." : DEMO_DISCLAIMER);
  const exportBadge = report.presentation?.badge ||
    (report.data_source === "real" ? "DATA RESPON NYATA" : DEMO_BADGE_LABEL);
  let preparedLogo = null;
  if (options.logoDataUrl !== undefined) {
    preparedLogo = await prepareDemoPdfLogo(options.logoDataUrl);
  } else {
    preparedLogo = await prepareDemoPdfLogo(identity.logoUrl);
  }
  const primaryHex = designConfig.primaryColor || DEFAULT_PRIMARY;
  const accentHex = designConfig.accentColor || DEFAULT_ACCENT;
  function hexRgb(hex) {
    const value = hex.replace("#", "");
    return [
      Number.parseInt(value.slice(0, 2), 16),
      Number.parseInt(value.slice(2, 4), 16),
      Number.parseInt(value.slice(4, 6), 16)
    ];
  }
  const primary = hexRgb(primaryHex);
  const accent = hexRgb(accentHex);

  function addPreparedLogo(x, y, maxWidth, maxHeight) {
    if (!preparedLogo) return false;
    try {
      let sourceWidth = 1;
      let sourceHeight = 1;
      if (typeof doc.getImageProperties === "function") {
        const properties = doc.getImageProperties(preparedLogo.dataUrl);
        sourceWidth = properties.width || sourceWidth;
        sourceHeight = properties.height || sourceHeight;
      }
      const size = getDemoPdfLogoSize(sourceWidth, sourceHeight, maxWidth, maxHeight);
      doc.addImage(preparedLogo.dataUrl, preparedLogo.format, x, y, size.width, size.height, undefined, "FAST");
      return true;
    } catch (error) {
      console.warn("Logo custom tidak dapat ditambahkan ke PDF.", error);
      return false;
    }
  }

  function addHeader() {
    if (!designConfig.header) return;
    doc.setFillColor(...primary);
    doc.rect(0, 0, pageWidth, 12, "F");
    doc.setFillColor(...accent);
    doc.rect(0, 12, pageWidth, 2, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text(identity.institutionName || "Survei App", 14, 8);
    addPreparedLogo(pageWidth - 22, 2, 8, 8);
  }

  function addFooter() {
    const pageCount = doc.getNumberOfPages();
    for (let page = 1; page <= pageCount; page += 1) {
      doc.setPage(page);
      if (!designConfig.footer) continue;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(70, 80, 90);
      doc.text(exportBadge, 14, pageHeight - 10);
      if (designConfig.confidentialityLabel) {
        doc.setTextColor(...primary);
        doc.text(designConfig.confidentialityText || "RAHASIA", pageWidth / 2, pageHeight - 10, { align: "center" });
      }
      if (designConfig.pageNumbers) {
        doc.setTextColor(70, 80, 90);
        doc.text(`Halaman ${page} dari ${pageCount}`, pageWidth - 14, pageHeight - 10, { align: "right" });
      }
    }
  }

  function addSectionTitle(title) {
    if (cursorY > pageHeight - 35) {
      doc.addPage();
      addHeader();
      cursorY = 22;
    }
    doc.setTextColor(...primary);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text(title, 14, cursorY);
    doc.setDrawColor(...accent);
    doc.setLineWidth(0.8);
    doc.line(14, cursorY + 2, pageWidth - 14, cursorY + 2);
    cursorY += 10;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
  }

  function addParagraph(text) {
    if (!text) return;
    doc.setTextColor(40, 48, 55);
    doc.setFontSize(10);
    const lines = doc.splitTextToSize(String(text), pageWidth - 28);
    const lineHeight = 5;
    if (cursorY + 6 + (lines.length * lineHeight) > pageHeight - 18) {
      doc.addPage();
      addHeader();
      cursorY = 22;
    }
    doc.text(lines, 14, cursorY + 6);
    cursorY += (lines.length * lineHeight) + 10;
  }

  function addWrappedSection(title, items) {
    const normalizedItems = items.filter(item =>
      typeof item === "string" ? item.trim() : typeof item?.text === "string" && item.text.trim()
    );
    const textItems = normalizedItems.map(item =>
      typeof item === "string" ? item : item.text
    );

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    const textHeight = textItems.reduce((height, text) => {
      const lines = doc.splitTextToSize(`• ${text}`, pageWidth - 28);
      return height + (lines.length * 5) + 10;
    }, 0);

    if (cursorY + 16 + textHeight > pageHeight - 18) {
      doc.addPage();
      addHeader();
      cursorY = 22;
    }

    addSectionTitle(title);
    cursorY += 6;
    textItems.forEach(text => addParagraph(`• ${text}`));
  }

  function runTable(tableOptions) {
    if (typeof doc.autoTable === "function") {
      doc.autoTable(tableOptions);
      return true;
    }
    if (typeof autoTable === "function") {
      autoTable(doc, tableOptions);
      return true;
    }
    return false;
  }

  addHeader();
  cursorY = 24;
  const hasCoverLogo = preparedLogo
    ? addPreparedLogo((pageWidth - 20) / 2, 20, 20, 18)
    : false;
  const coverTitleY = hasCoverLogo ? 52 : 42;
  const coverTemplateY = hasCoverLogo ? 62 : 52;
  const coverInstitutionY = hasCoverLogo ? 72 : 62;
  const coverDateY = hasCoverLogo ? 78 : 68;
  const coverCountY = hasCoverLogo ? 84 : 74;
  const coverAuthorY = hasCoverLogo ? 90 : 80;
  const coverDisclaimerY = hasCoverLogo ? 112 : 98;
  doc.setTextColor(...primary);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.text(report.title, pageWidth / 2, coverTitleY, { align: "center", maxWidth: pageWidth - 28 });
  doc.setFontSize(12);
  doc.setTextColor(...accent);
  doc.text(report.template?.label || "Laporan Survei", pageWidth / 2, coverTemplateY, { align: "center" });
  doc.setTextColor(70, 80, 90);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`Penyelenggara: ${identity.institutionName || report.metadata?.organization || "Survei App"}`, pageWidth / 2, coverInstitutionY, { align: "center" });
  if (identity.authorName) {
    doc.text(`Disusun oleh: ${identity.authorName}${identity.authorPosition ? ` — ${identity.authorPosition}` : ""}`, pageWidth / 2, coverAuthorY, { align: "center" });
  }
  doc.text(`Tanggal laporan: ${report.metadata?.report_date || "-"}`, pageWidth / 2, coverDateY, { align: "center" });
  doc.text(`Jumlah respons: ${report.response_count}`, pageWidth / 2, coverCountY, { align: "center" });
  doc.setFillColor(240, 247, 250);
  doc.roundedRect(14, coverDisclaimerY - 10, pageWidth - 28, 28, 3, 3, "F");
  doc.setFontSize(9);
  const disclaimerLines = doc.splitTextToSize(exportDisclaimer, pageWidth - 36);
  doc.text(disclaimerLines, pageWidth / 2, coverDisclaimerY, { align: "center", maxWidth: pageWidth - 36 });

  doc.addPage();
  addHeader();
  cursorY = 22;

  const methodology = report.sections.find(section => section.id === "methodology")?.content;
  if (methodology && report.designer?.components?.methodology !== false) {
    addSectionTitle("Metodologi");
    cursorY += 6;
    const methodologyRows = [
      ["Sumber data", `${methodology.data_source} · ${methodology.data_status}`],
      ["Jumlah respons", String(methodology.respondent_count)],
      ["Periode pengumpulan", methodology.collection_period || "Tidak tersedia"],
      ["Populasi", methodology.population || "Tidak tersedia"],
      ["Metode sampel", methodology.sample_method],
      ["Pengumpulan data", methodology.collection_method],
      ["Master / snapshot", `${methodology.master_template_id} · ${methodology.master_snapshot_version_id}`]
    ];
    if (runTable({
        startY: cursorY,
        head: [["Aspek", "Informasi"]],
        body: methodologyRows,
        theme: "grid",
        headStyles: { fillColor: primary, textColor: [255, 255, 255] },
        alternateRowStyles: { fillColor: [245, 249, 252] },
        margin: { left: 14, right: 14 },
        styles: { fontSize: 9, cellPadding: 2.5, overflow: "linebreak" }
      })) {
      cursorY = doc.lastAutoTable?.finalY ? doc.lastAutoTable.finalY + 8 : cursorY + 8;
    } else {
      cursorY += 5;
      methodologyRows.forEach(([label, value]) => addParagraph(`${label}: ${value}`));
    }
  }

  addSectionTitle("Hasil Analisis");
  cursorY += 6;
  report.question_statistics.forEach(question => {
    addSectionTitle(question.title);
    cursorY += 4;
    const rows = [];
    if (question.distribution?.length) {
      question.distribution.forEach(item => rows.push([item.value, String(item.count), `${item.percentage}%`]));
    } else if (question.rows?.length) {
      question.rows.forEach(row => row.distribution.forEach(item =>
        rows.push([`${row.label}: ${item.value}`, String(item.count), `${item.percentage}%`])));
    }
    if (rows.length) {
      if (report.designer?.components?.tables !== false && runTable({
          startY: cursorY,
          head: [["Nilai / Opsi", "Jumlah", "Persentase"]],
          body: rows,
          theme: "grid",
          headStyles: { fillColor: accent, textColor: [255, 255, 255] },
          margin: { left: 14, right: 14 },
          styles: { fontSize: 9, cellPadding: 2.5, overflow: "linebreak" }
        })) {
        cursorY = doc.lastAutoTable?.finalY ? doc.lastAutoTable.finalY + 6 : cursorY + 6;

        const chartRows = question.distribution || question.rows?.flatMap(row =>
          row.distribution.map(item => ({
            value: `${row.label}: ${item.value}`,
            percentage: item.percentage
          }))) || [];
        if (report.designer?.components?.charts !== false) chartRows.slice(0, 8).forEach(item => {
          if (cursorY > pageHeight - 24) {
            doc.addPage();
            addHeader();
            cursorY = 22;
          }
          doc.setFontSize(8);
          doc.setTextColor(40, 48, 55);
          const label = doc.splitTextToSize(item.value, 48)[0];
          doc.text(label, 14, cursorY);
          doc.setFillColor(220, 236, 242);
          doc.rect(64, cursorY - 3, 92, 4, "F");
          doc.setFillColor(...accent);
          doc.rect(64, cursorY - 3, 92 * Math.min(Number(item.percentage) / 100, 1), 4, "F");
          doc.text(`${item.percentage}%`, 160, cursorY);
          cursorY += 7;
        });
      } else {
        rows.forEach(row => addParagraph(row.join(" · ")));
      }
    } else {
      addParagraph(`${question.valid_response_count} jawaban tersedia; ringkasan tabel tidak tersedia untuk tipe ini.`);
    }
  });

  addWrappedSection(
    "Kesimpulan",
    report.findings.map(item => item.text)
  );

  addWrappedSection(
    "Rekomendasi",
    report.recommendations.map(item => item.text)
  );

  const limitations = report.sections.find(section => section.id === "limitations")?.content?.items || [];
  addWrappedSection("Keterbatasan", limitations);

  const appendicesEnabled = report.designer
    ? report.designer.components?.appendices === true
    : report.template?.id === "academic";
  if (appendicesEnabled) {
    const appendicesItems = getDemoPdfAppendicesItems(report);
    if (appendicesItems.length) {
      addWrappedSection("Lampiran", appendicesItems);
    }
  }

  addFooter();
  const blob = doc.output("blob");
  return {
    data: blob,
    filename: getDemoExportFilename(report, "pdf"),
    mimeType: "application/pdf"
  };
}

export const exportDemoPdf = createDemoPdf;
export const exportDemoXlsx = createDemoXlsx;
export const exportDemoCsv = createDemoCsv;

export function downloadDemoExport(result, documentRef = globalThis.document) {
  if (!result?.data || !result?.filename) throw new TypeError("Hasil ekspor tidak lengkap.");
  if (!documentRef?.createElement) throw new Error("Unduhan hanya tersedia pada aplikasi browser.");
  let blob = result.data;
  if (!(blob instanceof Blob)) blob = new Blob([blob], { type: result.mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = documentRef.createElement("a");
  anchor.href = url;
  anchor.download = result.filename;
  documentRef.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  globalThis.setTimeout?.(() => URL.revokeObjectURL(url), 1000);
  return result.filename;
}
