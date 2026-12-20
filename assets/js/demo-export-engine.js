import {
  DEMO_DATA_SOURCE,
  DEMO_DATASET_STATUS,
  DEMO_DISCLAIMER,
  DEMO_BADGE_LABEL
} from "./demo-dataset.js";
import {
  REPORT_LAYOUT_DEFAULTS,
  REPORT_PALETTE_SURVEI_GREEN,
  REPORT_FONT_REGISTRY,
  mixHex
} from "./report-design-system.js";

export const DEMO_EXPORT_ENGINE_VERSION = "1.0.0";

const DEFAULT_PRIMARY = "#176B55";
const DEFAULT_ACCENT = "#E7F5EF";

export function formatIndonesianInteger(value) {
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(Number(value) || 0);
}

export function formatIndonesianPercentage(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "0%";
  const formatted = new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: Number.isInteger(number) ? 0 : 1,
    maximumFractionDigits: 1
  }).format(number);
  return `${formatted}%`;
}

export function formatIndonesianDecimal(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "-";
  return new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1
  }).format(number);
}

export function getIndonesianQuestionType(type) {
  return ({
    yesno: "Ya / Tidak",
    radio: "Pilihan tunggal",
    checkbox: "Pilihan ganda",
    scale: "Skala",
    stars: "Rating bintang",
    choice_ae: "Pilihan",
    select: "Daftar pilihan",
    toggle: "Aktif / Tidak aktif",
    matrix: "Matriks",
    ranking: "Peringkat",
    input: "Isian singkat",
    textarea: "Isian panjang",
    datetimeupload: "Tanggal, waktu, atau berkas"
  })[type] || "Pertanyaan";
}

function hexToRgb(hex) {
  const value = /^#[0-9a-f]{6}$/i.test(String(hex || ""))
    ? String(hex).replace("#", "")
    : DEFAULT_PRIMARY.replace("#", "");
  return [
    Number.parseInt(value.slice(0, 2), 16),
    Number.parseInt(value.slice(2, 4), 16),
    Number.parseInt(value.slice(4, 6), 16)
  ];
}

function rgbToRelativeLuminance(rgb) {
  const channels = rgb.map(value => {
    const channel = value / 255;
    return channel <= 0.03928
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrastRatio(first, second) {
  const lighter = Math.max(
    rgbToRelativeLuminance(first),
    rgbToRelativeLuminance(second)
  );
  const darker = Math.min(
    rgbToRelativeLuminance(first),
    rgbToRelativeLuminance(second)
  );
  return (lighter + 0.05) / (darker + 0.05);
}

export function getReportSafeTextColor(backgroundHex, minimumRatio = 4.5) {
  const background = hexToRgb(backgroundHex);
  const darkText = [24, 34, 48];
  const whiteText = [255, 255, 255];
  const darkRatio = contrastRatio(darkText, background);
  const whiteRatio = contrastRatio(whiteText, background);
  if (darkRatio >= minimumRatio && darkRatio >= whiteRatio) return darkText;
  if (whiteRatio >= minimumRatio) return whiteText;
  return darkText;
}

export function getReportSafePrimaryText(primaryHex) {
  const primary = hexToRgb(primaryHex);
  if (contrastRatio(primary, [255, 255, 255]) >= 4.5) return primary;
  return [24, 34, 48];
}

export function rgbToReportArgb(rgb) {
  return `FF${rgb.map(value =>
    Number(value).toString(16).padStart(2, "0")
  ).join("").toUpperCase()}`;
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

async function prepareAcademicPdfFonts(doc, options = {}) {
  async function readFont(weight) {
    if (options.fontData?.[weight.file]) return options.fontData[weight.file];
    if (globalThis.process?.versions?.node) {
      const { readFile } = await import("node:fs/promises");
      const bytes = await readFile(weight.path);
      return bytes.toString("base64");
    }
    if (typeof globalThis.fetch === "function") {
      const response = await globalThis.fetch(weight.path);
      if (!response.ok) throw new Error(`Font laporan gagal dimuat: ${weight.path}`);
      const buffer = await response.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      let binary = "";
      for (let index = 0; index < bytes.length; index += 8192) {
        binary += String.fromCharCode(...bytes.subarray(index, index + 8192));
      }
      return btoa(binary);
    }
    throw new Error(`Font laporan belum tersedia untuk pendaftaran PDF: ${weight.path}`);
  }

  const weights = [
    [REPORT_FONT_REGISTRY.jakarta.regular, "PlusJakartaSans", "normal"],
    [REPORT_FONT_REGISTRY.jakarta.bold, "PlusJakartaSansBold", "normal"],
    [REPORT_FONT_REGISTRY.jakarta.extraBold, "PlusJakartaSansExtraBold", "normal"],
    [REPORT_FONT_REGISTRY.inter.regular, "Inter", "normal"],
    [REPORT_FONT_REGISTRY.inter.medium, "InterMedium", "normal"],
    [REPORT_FONT_REGISTRY.inter.bold, "InterBold", "normal"]
  ];
  for (const [weight, family, style] of weights) {
    const base64 = await readFont(weight);
    doc.addFileToVFS(weight.file, base64);
    doc.addFont(weight.file, family, style);
  }
  return true;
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
  if (Array.isArray(content.questions)) {
    content.questions.forEach((question, index) => {
      items.push(
        `${formatIndonesianInteger(index + 1)}. ${question.title || "Pertanyaan tanpa judul"} — ${getIndonesianQuestionType(question.type)}`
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
    const headerFill = "FF176B55";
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
      type: getIndonesianQuestionType(question.type),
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
    distribution.getColumn(4).numFmt = "0.0%";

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
      cell.font = { bold: true, color: { argb: "FF176B55" } };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFE7F5EF" } };
    });

    const buffer = await workbook.xlsx.writeBuffer();
    return {
      data: buffer,
      filename: getDemoExportFilename(report, "xlsx"),
      mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    };
  }
  const design = report.designer;
  const primary = design?.design?.primaryColor || DEFAULT_PRIMARY;
  const accent = design?.design?.accentColor || DEFAULT_ACCENT;
  const primaryHeaderTextArgb = rgbToReportArgb(getReportSafeTextColor(primary));
  const accentHeaderTextArgb = rgbToReportArgb(getReportSafeTextColor(accent));

  function addTitleSheet(name, lines) {
    const sheet = workbook.addWorksheet(name);
    sheet.getColumn(1).width = 28;
    sheet.getColumn(2).width = 70;
    lines.forEach((line, index) => {
      const row = sheet.addRow(Array.isArray(line) ? line : [line]);
      if (index === 0) {
        row.font = { bold: true, color: { argb: primaryHeaderTextArgb }, size: 16 };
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
  summary.getRow(1).font = { bold: true, color: { argb: primaryHeaderTextArgb }, size: 14 };
  summary.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: `FF${primary.replace("#", "")}` } };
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
    cell.font = { bold: true, color: { argb: primaryHeaderTextArgb } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: `FF${primary.replace("#", "")}` } };
  });
  distributionSheet.getColumn(4).numFmt = "0.0%";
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
      type: getIndonesianQuestionType(question.type),
      valid: question.valid_response_count,
      summary: question.descriptive_statistics
        ? JSON.stringify(question.descriptive_statistics)
        : ""
    });
  });
  statsSheet.getRow(1).eachCell(cell => {
    cell.font = { bold: true, color: { argb: primaryHeaderTextArgb } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: `FF${primary.replace("#", "")}` } };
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
    cell.font = { bold: true, color: { argb: primaryHeaderTextArgb } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: `FF${primary.replace("#", "")}` } };
  });
  profileSheet.getColumn(4).numFmt = "0.0%";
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
    cell.font = { bold: true, color: { argb: accentHeaderTextArgb } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: `FF${accent.replace("#", "")}` } };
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
  const academicDemoVisual =
    report.template?.id === "academic" &&
    report.data_source === DEMO_DATA_SOURCE;
  if (academicDemoVisual) {
    await prepareAcademicPdfFonts(doc, options);
  }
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
  const primaryTextOnWhite = getReportSafePrimaryText(primaryHex);
  const primaryHeaderText = getReportSafeTextColor(primaryHex);
  const accentHeaderText = getReportSafeTextColor(accentHex);
  const chartTrack = [231, 245, 239];
  const chartAccent = contrastRatio(accent, chartTrack) >= 3
    ? accent
    : hexRgb(DEFAULT_PRIMARY);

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
    doc.rect(0, 0, pageWidth, academicDemoVisual ? REPORT_LAYOUT_DEFAULTS.topBandHeight : 12, "F");
    if (!academicDemoVisual) {
      doc.setFillColor(...accent);
      doc.rect(0, 12, pageWidth, 2, "F");
    }
    doc.setFont(academicDemoVisual ? "PlusJakartaSansBold" : "helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...primaryHeaderText);
    doc.text(identity.institutionName || "Survei App", academicDemoVisual ? 18 : 14, 6);
    if (academicDemoVisual) {
      doc.text(report.template?.label || "Laporan Akademik", pageWidth - 18, 6, { align: "right" });
    } else {
      addPreparedLogo(pageWidth - 22, 2, 8, 8);
    }
  }

  function addFooter() {
    const pageCount = doc.getNumberOfPages();
    for (let page = 1; page <= pageCount; page += 1) {
      doc.setPage(page);
      if (!designConfig.footer) continue;
      doc.setFont(academicDemoVisual ? "Inter" : "helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(70, 80, 90);
      if (academicDemoVisual) {
        doc.setDrawColor(100, 116, 139);
        doc.setLineWidth(0.2);
        doc.line(18, pageHeight - 16, pageWidth - 18, pageHeight - 16);
      }
      doc.text(exportBadge, academicDemoVisual ? 18 : 14, pageHeight - 10);
      if (designConfig.confidentialityLabel) {
        doc.setTextColor(...primary);
        doc.text(designConfig.confidentialityText || "RAHASIA", pageWidth / 2, pageHeight - 10, { align: "center" });
      }
      if (designConfig.pageNumbers) {
        doc.setTextColor(70, 80, 90);
        doc.text(`Halaman ${page} dari ${pageCount}`, pageWidth - (academicDemoVisual ? 18 : 14), pageHeight - 10, { align: "right" });
      }
    }
  }

  function addSectionTitle(title) {
    if (cursorY > pageHeight - 35) {
      doc.addPage();
      addHeader();
      cursorY = 22;
    }
    doc.setTextColor(...(academicDemoVisual ? hexToRgb(REPORT_PALETTE_SURVEI_GREEN.tokens.primary) : primaryTextOnWhite));
    doc.setFont(academicDemoVisual ? "PlusJakartaSansExtraBold" : "helvetica", "normal");
    doc.setFontSize(academicDemoVisual ? 18 : 16);
    doc.text(title, academicDemoVisual ? 18 : 14, cursorY);
    doc.setDrawColor(...(academicDemoVisual ? hexToRgb(REPORT_PALETTE_SURVEI_GREEN.tokens.sec) : accent));
    doc.setLineWidth(academicDemoVisual ? 0.2 : 0.8);
    doc.line(academicDemoVisual ? 18 : 14, cursorY + 2, pageWidth - (academicDemoVisual ? 18 : 14), cursorY + 2);
    cursorY += 10;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
  }

  function addParagraph(text) {
    if (!text) return;
    doc.setTextColor(...(academicDemoVisual ? hexToRgb(REPORT_PALETTE_SURVEI_GREEN.tokens.ink) : [40,48,55]));
    doc.setFont(academicDemoVisual ? "Inter" : "helvetica", "normal");
    doc.setFontSize(academicDemoVisual ? 9.5 : 10);
    const width = academicDemoVisual ? REPORT_LAYOUT_DEFAULTS.textWidth : pageWidth - 28;
    const lines = doc.splitTextToSize(String(text), width);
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
    cursorY += 5;
    textItems.forEach(text => addParagraph(`• ${text}`));
  }

  function addCallout(text, neutral = false) {
    if (!text) return;
    const width = academicDemoVisual ? REPORT_LAYOUT_DEFAULTS.textWidth : pageWidth - 28;
    const x = academicDemoVisual ? 18 : 14;
    doc.setFont("Inter", academicDemoVisual ? "normal" : "normal");
    doc.setFontSize(9);
    const lines = doc.splitTextToSize(text, width - 12);
    const height = 8 + (lines.length * 4.5);
    if (cursorY + height > pageHeight - 18) {
      doc.addPage();
      addHeader();
      cursorY = 22;
    }
    doc.setFillColor(...hexToRgb(neutral ? "#F7F9FC" : REPORT_PALETTE_SURVEI_GREEN.tokens.mint));
    doc.roundedRect(x, cursorY, width, height, 2, 2, "F");
    doc.setFillColor(...hexToRgb(REPORT_PALETTE_SURVEI_GREEN.tokens.primary));
    doc.rect(x, cursorY, 1.2, height, "F");
    doc.setTextColor(...hexToRgb(REPORT_PALETTE_SURVEI_GREEN.tokens.ink));
    doc.setFont("Inter", "normal");
    doc.text(lines, x + 6, cursorY + 7);
    cursorY += height + 5;
  }

  function addKpiStrip(items) {
    if (!academicDemoVisual || !items.length) return;
    const y = cursorY;
    const x = 18;
    const width = REPORT_LAYOUT_DEFAULTS.textWidth;
    const columnWidth = width / items.length;
    doc.setDrawColor(...hexToRgb(REPORT_PALETTE_SURVEI_GREEN.tokens.sec));
    doc.setLineWidth(0.2);
    doc.line(x, y, x + width, y);
    doc.line(x, y + 18, x + width, y + 18);
    items.forEach((item, index) => {
      const columnX = x + (index * columnWidth);
      if (index > 0) {
        doc.setDrawColor(...hexToRgb(REPORT_PALETTE_SURVEI_GREEN.tokens.sec));
        doc.line(columnX, y + 3, columnX, y + 15);
      }
      doc.setTextColor(...hexToRgb(REPORT_PALETTE_SURVEI_GREEN.tokens.primary));
      doc.setFont("PlusJakartaSansExtraBold", "normal");
      doc.setFontSize(18);
      doc.text(item.value, columnX + 4, y + 10);
      doc.setTextColor(...hexToRgb(REPORT_PALETTE_SURVEI_GREEN.tokens.sec));
      doc.setFont("Inter", "normal");
      doc.setFontSize(7.5);
      doc.text(item.label, columnX + 4, y + 16);
    });
    cursorY = y + 23;
  }

  function addQuestionTitle(question, questionIndex) {
    if (cursorY > pageHeight - 40) {
      doc.addPage();
      addHeader();
      cursorY = 22;
    }
    const x = 18;
    const badgeWidth = 9;
    doc.setFillColor(...hexToRgb(REPORT_PALETTE_SURVEI_GREEN.tokens.primary));
    doc.roundedRect(x, cursorY - 4, badgeWidth, 6, 1.5, 1.5, "F");
    doc.setTextColor(...hexToRgb(REPORT_PALETTE_SURVEI_GREEN.tokens.white));
    doc.setFont("InterBold", "normal");
    doc.setFontSize(7.5);
    doc.text(`P${questionIndex + 1}`, x + badgeWidth / 2, cursorY, { align: "center" });
    doc.setTextColor(...hexToRgb(REPORT_PALETTE_SURVEI_GREEN.tokens.ink));
    doc.setFont("PlusJakartaSansBold", "normal");
    doc.setFontSize(10.5);
    const titleLines = doc.splitTextToSize(question.title, REPORT_LAYOUT_DEFAULTS.textWidth - 12);
    doc.text(titleLines, x + 12, cursorY);
    cursorY += Math.max(10, titleLines.length * 5.5);
    doc.setTextColor(...hexToRgb(REPORT_PALETTE_SURVEI_GREEN.tokens.sec));
    doc.setFont("Inter", "normal");
    doc.setFontSize(7.5);
    doc.text(
      `${getIndonesianQuestionType(question.type)} · n = ${formatIndonesianInteger(question.valid_response_count)}`,
      x + 12,
      cursorY
    );
    cursorY += 6;
  }

  function addMatrixStackedBar(row) {
    const matrixOptions = [
      "Sangat tidak setuju",
      "Tidak setuju",
      "Netral",
      "Setuju",
      "Sangat setuju"
    ];
    const label = String(row.label || "");
    const distribution = Array.isArray(row.distribution) ? row.distribution : [];
    const counts = matrixOptions.map(option =>
      distribution.find(item => String(item.value).includes(option))?.count || 0
    );
    const total = counts.reduce((sum, count) => sum + count, 0) || 1;
    const labelWidth = 48;
    const barX = 66;
    const barWidth = 126;
    const labelLines = doc.splitTextToSize(label, labelWidth - 2);
    doc.setFont("Inter", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...hexToRgb(REPORT_PALETTE_SURVEI_GREEN.tokens.ink));
    doc.text(labelLines, 18, cursorY);
    let segmentX = barX;
    const segmentColors = [
      mixHex(REPORT_PALETTE_SURVEI_GREEN.tokens.sec, REPORT_PALETTE_SURVEI_GREEN.tokens.white, 0.55),
      "#CBD1DA",
      mixHex(REPORT_PALETTE_SURVEI_GREEN.tokens.sec, REPORT_PALETTE_SURVEI_GREEN.tokens.white, 0.55),
      mixHex(REPORT_PALETTE_SURVEI_GREEN.tokens.primary, REPORT_PALETTE_SURVEI_GREEN.tokens.white, 0.25),
      REPORT_PALETTE_SURVEI_GREEN.tokens.primary
    ];
    counts.forEach((count, index) => {
      const segmentWidth = barWidth * (count / total);
      if (segmentWidth <= 0) return;
      doc.setFillColor(...hexToRgb(segmentColors[index]));
      doc.rect(segmentX, cursorY - 3.2, segmentWidth, 4.5, "F");
      if (count > 0) {
        doc.setFont("InterBold", "normal");
        doc.setFontSize(7);
        doc.setTextColor(...(index === 4 ? hexToRgb(REPORT_PALETTE_SURVEI_GREEN.tokens.white) : hexToRgb(REPORT_PALETTE_SURVEI_GREEN.tokens.ink)));
        doc.text(String(count), segmentX + (segmentWidth / 2), cursorY, { align: "center" });
      }
      segmentX += segmentWidth;
    });
    cursorY += 7;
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
  doc.setTextColor(...(academicDemoVisual ? hexToRgb(REPORT_PALETTE_SURVEI_GREEN.tokens.ink) : primaryTextOnWhite));
  doc.setFont(academicDemoVisual ? "PlusJakartaSansExtraBold" : "helvetica", "normal");
  doc.setFontSize(academicDemoVisual ? 26 : 24);
  doc.text(report.title, pageWidth / 2, coverTitleY, { align: "center", maxWidth: pageWidth - 36 });
  doc.setFontSize(academicDemoVisual ? 11 : 12);
  doc.setFont(academicDemoVisual ? "InterBold" : "helvetica", "normal");
  doc.setTextColor(...primaryTextOnWhite);
  doc.text(report.template?.label || "Laporan Survei", pageWidth / 2, coverTemplateY, { align: "center" });
  doc.setTextColor(...(academicDemoVisual ? hexToRgb(REPORT_PALETTE_SURVEI_GREEN.tokens.sec) : [70,80,90]));
  doc.setFont(academicDemoVisual ? "Inter" : "helvetica", "normal");
  doc.setFontSize(academicDemoVisual ? 9.5 : 10);
  doc.text(`Penyelenggara: ${identity.institutionName || report.metadata?.organization || "Survei App"}`, pageWidth / 2, coverInstitutionY, { align: "center" });
  if (identity.authorName) {
    doc.text(`Disusun oleh: ${identity.authorName}${identity.authorPosition ? ` — ${identity.authorPosition}` : ""}`, pageWidth / 2, coverAuthorY, { align: "center" });
  }
  doc.text(`Tanggal laporan: ${report.metadata?.report_date || "-"}`, pageWidth / 2, coverDateY, { align: "center" });
  doc.text(`Jumlah responden: ${formatIndonesianInteger(report.response_count)}`, pageWidth / 2, coverCountY, { align: "center" });
  doc.setFillColor(231, 245, 239);
  doc.roundedRect(14, coverDisclaimerY - 10, pageWidth - 28, 28, 3, 3, "F");
  doc.setFontSize(9);
  doc.setTextColor(24, 34, 48);
  const disclaimerLines = doc.splitTextToSize(exportDisclaimer, pageWidth - 36);
  doc.text(disclaimerLines, pageWidth / 2, coverDisclaimerY, { align: "center", maxWidth: pageWidth - 36 });

  doc.addPage();
  addHeader();
  cursorY = 22;

  const methodology = report.sections.find(section => section.id === "methodology")?.content;
  if (methodology && report.designer?.components?.methodology !== false) {
    addSectionTitle("Metodologi");
    cursorY += 6;
    const humanSource = methodology.data_source === "synthetic_demo"
      ? "Data simulasi"
      : methodology.data_source === "real"
        ? "Respons survei produksi"
        : "Sumber belum dicantumkan";
    const methodologyRows = [
      ["Sumber data", humanSource],
      ["Jumlah responden", formatIndonesianInteger(methodology.respondent_count)],
      ["Periode pengumpulan", methodology.collection_period || "Belum dicantumkan"],
      ["Populasi", methodology.population || "Belum dicantumkan"],
      ["Metode sampel", methodology.sample_method],
      ["Pengumpulan data", methodology.collection_method],
    ];
    if (runTable({
        startY: cursorY,
        head: [["Aspek", "Informasi"]],
        body: methodologyRows,
        theme: "grid",
        headStyles: { fillColor: primary, textColor: primaryHeaderText },
        alternateRowStyles: { fillColor: [247, 249, 252] },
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
  const restoreSevenPageAcademicLayout =
    report.template?.id === "academic" &&
    report.data_source === DEMO_DATA_SOURCE;

  report.question_statistics.forEach((question, questionIndex) => {
    if (restoreSevenPageAcademicLayout && questionIndex === 2) {
      doc.addPage();
      addHeader();
      cursorY = 22;
    }
    if (restoreSevenPageAcademicLayout && questionIndex === 4) {
      doc.addPage();
      addHeader();
      cursorY = 22;
    }
    if (restoreSevenPageAcademicLayout && questionIndex === 5) {
      doc.addPage();
      addHeader();
      cursorY = 22;
    }
    if (restoreSevenPageAcademicLayout && questionIndex === 6) {
      doc.addPage();
      addHeader();
      cursorY = 22;
    }
    if (academicDemoVisual) {
      addQuestionTitle(question, questionIndex);
    } else {
      addSectionTitle(question.title);
      cursorY += 4;
    }
    const rows = [];
    if (question.distribution?.length) {
      question.distribution.forEach(item => rows.push([
        item.value,
        formatIndonesianInteger(item.count),
        formatIndonesianPercentage(item.percentage)
      ]));
    } else if (question.rows?.length) {
      question.rows.forEach(row => row.distribution.forEach(item =>
        rows.push([
          `${row.label}: ${item.value}`,
          formatIndonesianInteger(item.count),
          formatIndonesianPercentage(item.percentage)
        ])));
    }
    let tableHead = [["Nilai / Opsi", "Jumlah", "Persentase"]];
    let tableBody = rows;
    if (academicDemoVisual && question.type === "matrix" && question.rows?.length) {
      const matrixOptions = [
        "Sangat tidak setuju",
        "Tidak setuju",
        "Netral",
        "Setuju",
        "Sangat setuju"
      ];
      tableHead = [["Pernyataan", ...matrixOptions]];
      tableBody = question.rows.map(row => [
        row.label,
        ...matrixOptions.map(option =>
          formatIndonesianInteger(
            row.distribution.find(item => String(item.value).includes(option))?.count || 0
          )
        )
      ]);
    }
    if (rows.length) {
      if (report.designer?.components?.tables !== false && runTable({
          startY: cursorY,
          head: tableHead,
          body: tableBody,
          theme: "grid",
          headStyles: academicDemoVisual
            ? {
                fillColor: hexToRgb(REPORT_PALETTE_SURVEI_GREEN.tokens.primary),
                textColor: hexToRgb(REPORT_PALETTE_SURVEI_GREEN.tokens.white),
                font: "InterBold",
                fontStyle: "normal"
              }
            : { fillColor: accent, textColor: accentHeaderText },
          bodyStyles: academicDemoVisual
            ? { font: "Inter", fontStyle: "normal", textColor: hexToRgb(REPORT_PALETTE_SURVEI_GREEN.tokens.ink) }
            : {},
          margin: { left: academicDemoVisual ? 18 : 14, right: academicDemoVisual ? 18 : 14 },
          rowPageBreak: "avoid",
          pageBreak: restoreSevenPageAcademicLayout && question.type === "matrix" ? "avoid" : "auto",
          styles: academicDemoVisual
            ? { fontSize: 9.5, cellPadding: 2.5, overflow: "linebreak" }
            : { fontSize: 9, cellPadding: 2.5, overflow: "linebreak" }
        })) {
        cursorY = doc.lastAutoTable?.finalY ? doc.lastAutoTable.finalY + 6 : cursorY + 6;

        const chartRows = question.distribution || question.rows?.flatMap(row =>
          row.distribution.map(item => ({
            value: `${row.label}: ${item.value}`,
            percentage: item.percentage
          }))) || [];
        if (academicDemoVisual && question.type === "matrix") {
          const legend = [
            ["Sangat tidak setuju", mixHex(REPORT_PALETTE_SURVEI_GREEN.tokens.sec, REPORT_PALETTE_SURVEI_GREEN.tokens.white, 0.55)],
            ["Tidak setuju", "#CBD1DA"],
            ["Netral", mixHex(REPORT_PALETTE_SURVEI_GREEN.tokens.sec, REPORT_PALETTE_SURVEI_GREEN.tokens.white, 0.55)],
            ["Setuju", mixHex(REPORT_PALETTE_SURVEI_GREEN.tokens.primary, REPORT_PALETTE_SURVEI_GREEN.tokens.white, 0.25)],
            ["Sangat setuju", REPORT_PALETTE_SURVEI_GREEN.tokens.primary]
          ];
          doc.setFont("Inter", "normal");
          doc.setFontSize(7.5);
          let legendX = 18;
          legend.forEach(([label, color]) => {
            doc.setFillColor(...hexToRgb(color));
            doc.roundedRect(legendX, cursorY - 3, 3, 3, 0.5, 0.5, "F");
            doc.setTextColor(...hexToRgb(REPORT_PALETTE_SURVEI_GREEN.tokens.sec));
            doc.text(label, legendX + 4.5, cursorY);
            legendX += 34;
          });
          cursorY += 8;
          question.rows.forEach(row => addMatrixStackedBar(row));
        }
        const renderAcademicMatrixChart =
          !(
            restoreSevenPageAcademicLayout &&
            ["matrix", "scale", "checkbox"].includes(question.type)
          );
        if (report.designer?.components?.charts !== false &&
            renderAcademicMatrixChart) {
          const largestPercentage = Math.max(...chartRows.map(item => Number(item.percentage) || 0));
          chartRows.slice(0, 8).forEach(item => {
          if (cursorY > pageHeight - 24) {
            doc.addPage();
            addHeader();
            cursorY = 22;
          }
          doc.setFont(academicDemoVisual ? "Inter" : "helvetica", "normal");
          doc.setFontSize(academicDemoVisual ? 7.5 : 8);
          doc.setTextColor(...(academicDemoVisual ? hexToRgb(REPORT_PALETTE_SURVEI_GREEN.tokens.ink) : [40,48,55]));
          const label = doc.splitTextToSize(item.value, 48)[0];
          doc.text(label, 14, cursorY);
          doc.setFillColor(...(academicDemoVisual
            ? hexToRgb(REPORT_PALETTE_SURVEI_GREEN.tokens.mint)
            : chartTrack));
          doc.rect(64, cursorY - 3, 92, 4, "F");
          doc.setFillColor(...(academicDemoVisual
            ? hexToRgb(
                Number(item.percentage) === largestPercentage
                  ? REPORT_PALETTE_SURVEI_GREEN.tokens.primary
                  : mixHex(REPORT_PALETTE_SURVEI_GREEN.tokens.primary, REPORT_PALETTE_SURVEI_GREEN.tokens.white, 0.55)
              )
            : chartAccent));
          doc.rect(64, cursorY - 3, 92 * Math.min(Number(item.percentage) / 100, 1), 4, "F");
          doc.setFont(academicDemoVisual ? "InterBold" : "helvetica", "normal");
          doc.setTextColor(...(academicDemoVisual ? hexToRgb(REPORT_PALETTE_SURVEI_GREEN.tokens.ink) : [40,48,55]));
          doc.text(formatIndonesianPercentage(item.percentage), 160, cursorY);
          cursorY += 7;
        });
        }
      } else {
        rows.forEach(row => addParagraph(row.join(" · ")));
      }
    } else {
      const openQuestionMessage = `${formatIndonesianInteger(question.valid_response_count)} jawaban tersedia; ringkasan tabel tidak diperlukan untuk tipe pertanyaan ini.`;
      if (academicDemoVisual) {
        addCallout(openQuestionMessage);
      } else {
        addParagraph(openQuestionMessage);
      }
    }
  });

  addWrappedSection(
    "Kesimpulan",
    report.findings.map(item => item.text)
  );

  if (restoreSevenPageAcademicLayout) {
    while (doc.getNumberOfPages() < 6) {
      doc.addPage();
      addHeader();
      cursorY = 22;
    }
  }

  addWrappedSection(
    "Rekomendasi",
    report.recommendations.map(item => item.text)
  );

  const limitations = report.sections.find(section => section.id === "limitations")?.content?.items || [];
  addWrappedSection("Keterbatasan", limitations);

  if (restoreSevenPageAcademicLayout) {
    while (doc.getNumberOfPages() < 7) {
      doc.addPage();
      addHeader();
      cursorY = 22;
    }
  }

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
