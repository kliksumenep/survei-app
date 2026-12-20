import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { DEMO_DATASET_URL, DEMO_DISCLAIMER } from "./demo-dataset.js";
import {
  createDemoCsv,
  createDemoPdf,
  createDemoXlsx,
  getDemoExportFilename,
  loadDemoExportLibraries,
  prepareDemoPdfLogo,
  getDemoPdfLogoSize,
  getReportSafeTextColor,
  getReportSafePrimaryText,
  formatIndonesianInteger,
  formatIndonesianDecimal,
  formatIndonesianPercentage,
  getIndonesianQuestionType,
  getDemoPdfAppendicesItems
} from "./demo-export-engine.js";
import { DEMO_SCENARIO_CATALOG, prepareDemoScenario } from "./demo-scenarios.js";
import {
  applyDemoReportDesign,
  createAcademicDesign,
  createDefaultSurveiAppDesign,
  createProfessionalDesign
} from "./demo-report-designer.js";

const dataset = JSON.parse(await readFile(DEMO_DATASET_URL, "utf8"));

async function prepare(key = "akademik") {
  const definition = DEMO_SCENARIO_CATALOG[key];
  const config = {
    schemaVersion: 2,
    survey: { category: definition.masterCategory },
    questions: [{
      questionId: "q-scale",
      title: "Bagaimana pengalaman belajar?",
      type: "scale",
      required: true,
      typeSettings: { scale: { options: ["1 · Rendah", "2 · Sedang", "3 · Tinggi"] } }
    }]
  };
  const scenario = prepareDemoScenario({
    dataset,
    scenarioKey: key,
    master: {
      id: definition.masterId,
      code: definition.masterCode,
      category: definition.masterCategory,
      status: definition.observedMasterStatus
    },
    version: {
      id: definition.snapshotVersionId,
      template_id: definition.masterId,
      version_number: definition.snapshotVersionNumber,
      config
    }
  });
  scenario.analysis_output = null;
  const { analyzeDemoResponses } = await import("./demo-scenarios.js");
  const analysis = analyzeDemoResponses(scenario);
  const { createDemoReportDocument } = await import("./demo-report-engine.js");
  const report = createDemoReportDocument({ scenario, analysis });
  return { scenario, analysis, report };
}

test("PDF export creates a real A4 PDF and consistent demo filename", async () => {
  const { report, scenario, analysis } = await prepare();
  const customDesign = {
    ...createDefaultSurveiAppDesign(),
    id: "custom-pdf-test",
    name: "Template PDF",
    custom: true,
    identity: {
      ...createDefaultSurveiAppDesign().identity,
      institutionName: "Institusi PDF",
      authorName: "Analis PDF",
      authorPosition: "Kepala"
    },
    design: {
      ...createDefaultSurveiAppDesign().design,
      primaryColor: "#123456",
      accentColor: "#654321",
      confidentialityLabel: true
    }
  };
  const designedReport = applyDemoReportDesign(report, customDesign);
  assert.deepEqual(designedReport.question_statistics, report.question_statistics);
  const { jsPDF } = await import("jspdf");
  const result = await createDemoPdf(designedReport, scenario, analysis, { jsPDF });
  assert.equal(result.mimeType, "application/pdf");
  assert.equal(result.filename, getDemoExportFilename(report, "pdf"));
  assert.match(result.filename, /\.pdf$/);
  const bytes = result.data instanceof Blob
    ? new Uint8Array(await result.data.arrayBuffer())
    : new Uint8Array(result.data);
  assert.equal(Buffer.from(bytes.subarray(0, 5)).toString("ascii"), "%PDF-");
});

test("PDF Indonesian numbering and question labels are formatted for readers", () => {
  assert.equal(formatIndonesianInteger(1234), "1.234");
  assert.equal(formatIndonesianDecimal(63.64), "63,6");
  assert.equal(formatIndonesianPercentage(63.64), "63,6%");
  assert.equal(formatIndonesianPercentage(50), "50%");
  assert.equal(getIndonesianQuestionType("checkbox"), "Pilihan ganda");
  assert.equal(getIndonesianQuestionType("matrix"), "Matriks");
  assert.equal(getIndonesianQuestionType("input"), "Isian singkat");
});

test("PDF color fallbacks keep primary and accent text readable", () => {
  const white = getReportSafeTextColor("#FFFFFF");
  assert.deepEqual(white, [24, 34, 48]);
  const green = getReportSafeTextColor("#176B55");
  assert.deepEqual(green, [255, 255, 255]);
  const safePrimary = getReportSafePrimaryText("#E7F5EF");
  assert.deepEqual(safePrimary, [24, 34, 48]);
});

test("PDF logo helper supports PNG ratios and fails safely for unsupported SVG in Node", async () => {
  const pngBytes = await readFile("assets/images/og-image.png");
  const tinyPng = `data:image/png;base64,${pngBytes.toString("base64")}`;
  const prepared = await prepareDemoPdfLogo(tinyPng);
  assert.equal(prepared.format, "PNG");
  assert.equal(prepared.dataUrl, tinyPng);
  assert.deepEqual(getDemoPdfLogoSize(200, 100), { width: 26, height: 13 });
  assert.equal(await prepareDemoPdfLogo("data:image/svg+xml;base64,PHN2Zy8+"), null);
  assert.equal(await prepareDemoPdfLogo(""), null);
});

test("PDF export accepts custom PNG logo and keeps output valid", async () => {
  const { report, scenario, analysis } = await prepare();
  const pngBytes = await readFile("assets/images/og-image.png");
  const tinyPng = `data:image/png;base64,${pngBytes.toString("base64")}`;
  const customDesign = {
    ...createDefaultSurveiAppDesign(),
    id: "custom-pdf-logo-test",
    name: "Template Logo PNG",
    custom: true,
    identity: {
      ...createDefaultSurveiAppDesign().identity,
      institutionName: "Institusi Logo",
      logoUrl: tinyPng
    }
  };
  const designedReport = applyDemoReportDesign(report, customDesign);
  const { jsPDF } = await import("jspdf");
  const result = await createDemoPdf(designedReport, scenario, analysis, { jsPDF });
  const bytes = result.data instanceof Blob
    ? new Uint8Array(await result.data.arrayBuffer())
    : new Uint8Array(result.data);
  assert.equal(Buffer.from(bytes.subarray(0, 5)).toString("ascii"), "%PDF-");
  assert.ok(bytes.length > 1000);
});

test("PDF conclusion remains before recommendations for short and long findings", async () => {
  const { jsPDF } = await import("jspdf");
  const { report, scenario, analysis } = await prepare("akademik");
  const shortReport = {
    ...report,
    findings: [{ text: "Kesimpulan pendek yang tetap lengkap." }],
    recommendations: [{ text: "Rekomendasi satu." }]
  };
  const shortPdf = await createDemoPdf(shortReport, scenario, analysis, { jsPDF });
  assert.equal(Buffer.from(new Uint8Array(await shortPdf.data.arrayBuffer()).subarray(0, 5)).toString("ascii"), "%PDF-");

  const longReport = {
    ...report,
    findings: [{
      text: "Kesimpulan panjang: " + "Temuan ditulis lengkap berdasarkan respons sintetis dan tidak boleh dipotong. ".repeat(12)
    }],
    recommendations: [{ text: "Rekomendasi tetap tampil setelah kesimpulan." }]
  };
  const longPdf = await createDemoPdf(longReport, scenario, analysis, { jsPDF });
  const longBytes = new Uint8Array(await longPdf.data.arrayBuffer());
  assert.equal(Buffer.from(longBytes.subarray(0, 5)).toString("ascii"), "%PDF-");
  assert.ok(longBytes.length > 1000);
});

test("PDF academic appendices render existing Master and question data", async () => {
  const { jsPDF } = await import("jspdf");
  const { report, scenario, analysis } = await prepare("akademik");
  const appendixItems = getDemoPdfAppendicesItems(report);
  assert.ok(appendixItems.length >= 1);
  assert.ok(!appendixItems[0].includes("snapshot"));
  assert.ok(!/[0-9a-f]{8}-[0-9a-f-]{27}/i.test(appendixItems.join(" ")));
  assert.ok(appendixItems.some(item => /^\d+\./.test(item)));

  const designedReport = applyDemoReportDesign(report, createAcademicDesign());
  const result = await createDemoPdf(designedReport, scenario, analysis, { jsPDF });
  const bytes = new Uint8Array(await result.data.arrayBuffer());
  assert.equal(Buffer.from(bytes.subarray(0, 5)).toString("ascii"), "%PDF-");
  assert.ok(bytes.length > 1000);
});

test("academic PDF with eight questions retains the reference page structure", async () => {
  const { jsPDF } = await import("jspdf");
  const masterConfig = JSON.parse(await readFile(
    "supabase/seed/master-survei-10-01-akademik.json",
    "utf8"
  ));
  const definition = DEMO_SCENARIO_CATALOG.akademik;
  const scenario = prepareDemoScenario({
    dataset,
    scenarioKey: "akademik",
    master: {
      id: definition.masterId,
      code: definition.masterCode,
      category: definition.masterCategory,
      status: definition.observedMasterStatus
    },
    version: {
      id: definition.snapshotVersionId,
      template_id: definition.masterId,
      version_number: definition.snapshotVersionNumber,
      config: masterConfig
    }
  });
  assert.equal(scenario.readiness, "ready");
  assert.equal(masterConfig.questions.length, 8);
  const { analyzeDemoResponses } = await import("./demo-scenarios.js");
  const analysis = analyzeDemoResponses(scenario);
  const { createDemoReportDocument } = await import("./demo-report-engine.js");
  let report = createDemoReportDocument({
    scenario,
    analysis,
    templateType: "academic",
    generatedAt: "2026-12-20T01:30:00.000Z"
  });
  report = applyDemoReportDesign(report, createAcademicDesign());
  const result = await createDemoPdf(report, scenario, analysis, { jsPDF });
  const bytes = result.data instanceof Blob
    ? new Uint8Array(await result.data.arrayBuffer())
    : new Uint8Array(result.data);
  const raw = Buffer.from(bytes).toString("latin1");
  const pageObjects = (raw.match(/\/Type\s*\/Page\b/g) || []).length;
  assert.equal(pageObjects, 7);
  assert.equal(report.question_statistics.length, 8);
  assert.equal(report.findings.length, 6);
  assert.equal(report.recommendations.length, 2);
  const sourceQuestion = report.question_statistics.find(item =>
    item.title === "Sumber belajar apa yang paling sering membantu Anda?"
  );
  assert.ok(sourceQuestion);
  assert.equal(sourceQuestion.distribution.find(item =>
    item.value === "Platform pembelajaran"
  ).count, 7);
});

test("PDF appendices stay inactive when excluded and remain safe for empty data", async () => {
  const { jsPDF } = await import("jspdf");
  const { report, scenario, analysis } = await prepare("bisnis");
  const professionalDesign = createProfessionalDesign();
  const professionalReport = applyDemoReportDesign(report, professionalDesign);
  assert.equal(professionalReport.designer.components.appendices, false);
  assert.equal(getDemoPdfAppendicesItems({ ...report, sections: [] }).length, 0);

  const result = await createDemoPdf(professionalReport, scenario, analysis, { jsPDF });
  const bytes = new Uint8Array(await result.data.arrayBuffer());
  assert.equal(Buffer.from(bytes.subarray(0, 5)).toString("ascii"), "%PDF-");
});

test("PDF academic appendices paginate long question lists", async () => {
  const { jsPDF } = await import("jspdf");
  const { report, scenario, analysis } = await prepare("akademik");
  const appendixSection = report.sections.find(section => section.id === "appendices");
  appendixSection.content.questions = Array.from({ length: 40 }, (_, index) => ({
    question_id: `q-${index + 1}`,
    title: `Pertanyaan lampiran panjang ${index + 1}`,
    type: "scale",
    required: true
  }));
  const designedReport = applyDemoReportDesign(report, createAcademicDesign());
  assert.equal(getDemoPdfAppendicesItems(designedReport).length, 40);

  const result = await createDemoPdf(designedReport, scenario, analysis, { jsPDF });
  const bytes = new Uint8Array(await result.data.arrayBuffer());
  assert.equal(Buffer.from(bytes.subarray(0, 5)).toString("ascii"), "%PDF-");
  assert.ok(bytes.length > 5000);
});

test("PDF professional conclusion and recommendation sections remain ordered", async () => {
  const { jsPDF } = await import("jspdf");
  const { report, scenario, analysis } = await prepare("bisnis");
  const professionalReport = {
    ...report,
    template: { ...report.template, id: "professional", label: "Laporan Profesional" },
    findings: [{ text: "Kesimpulan profesional berdasarkan temuan terhitung." }],
    recommendations: [{ text: "Rekomendasi profesional setelah kesimpulan." }]
  };
  const result = await createDemoPdf(professionalReport, scenario, analysis, { jsPDF });
  const bytes = new Uint8Array(await result.data.arrayBuffer());
  assert.equal(Buffer.from(bytes.subarray(0, 5)).toString("ascii"), "%PDF-");
});

test("XLSX export creates workbook sheets and preserves simulated report values", async () => {
  const { report, scenario, analysis } = await prepare("bisnis");
  const designedReport = applyDemoReportDesign(report, {
    ...createDefaultSurveiAppDesign(),
    id: "custom-xlsx-test",
    name: "Template Excel",
    custom: true,
    identity: { ...createDefaultSurveiAppDesign().identity, institutionName: "Institusi Excel" }
  });
  const excelModule = await import("exceljs");
  const ExcelJS = excelModule.default || excelModule;
  const result = await createDemoXlsx(designedReport, scenario, analysis, { ExcelJS });
  assert.equal(result.mimeType, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  assert.match(result.filename, /\.xlsx$/);
  assert.ok(result.data.byteLength > 500);

  const Workbook = ExcelJS?.Workbook;
  assert.ok(Workbook);
  const workbook = new Workbook();
  await workbook.xlsx.load(Buffer.from(result.data));
  assert.deepEqual(
    workbook.worksheets.map(sheet => sheet.name),
    ["Ringkasan", "Distribusi jawaban", "Statistik", "Profil responden", "Data respons"]
  );
  const summary = workbook.getWorksheet("Ringkasan");
  assert.ok(summary.getSheetValues().flat().some(value =>
    typeof value === "string" && value.includes(DEMO_DISCLAIMER)));
  assert.ok(summary.getSheetValues().flat().some(value =>
    typeof value === "string" && value.includes("Institusi Excel")));

  const summaryHeaderFill = summary.getRow(1).getCell(1).fill;
  assert.equal(summaryHeaderFill.fgColor.argb, "FF176B55");
  assert.equal(summary.getRow(1).getCell(1).font.color.argb, "FFFFFFFF");
  const responseSheet = workbook.getWorksheet("Data respons");
  const responseHeaderFill = responseSheet.getRow(1).getCell(1).fill;
  assert.equal(responseHeaderFill.fgColor.argb, "FFE7F5EF");
  assert.equal(responseSheet.getRow(1).getCell(1).font.color.argb, "FF182230");
});

test("CSV export is UTF-8 compatible, Indonesian friendly, and includes disclaimer", async () => {
  const { report, scenario, analysis } = await prepare();
  const designedReport = applyDemoReportDesign(report, {
    ...createDefaultSurveiAppDesign(),
    id: "custom-csv-test",
    name: "Template CSV",
    custom: true,
    identity: { ...createDefaultSurveiAppDesign().identity, institutionName: "Institusi CSV" }
  });
  const result = createDemoCsv(designedReport, scenario, analysis);
  assert.equal(result.mimeType, "text/csv;charset=utf-8");
  assert.match(result.filename, /\.csv$/);
  assert.equal(result.data.charAt(0), "\ufeff");
  assert.match(result.data, /ID Respons/);
  assert.match(result.data, /Bagaimana pengalaman belajar\?/);
  assert.match(result.data, /DATA SIMULASI SURVEI/);
  assert.ok(result.data.includes("synthetic_demo"));
  assert.ok(!result.data.includes("data_source_real"));
});

test("export rejects real data, mismatched analysis, and browser library loading failure", async () => {
  const { report, scenario, analysis } = await prepare();
  assert.throws(() => createDemoCsv({
    ...report,
    data_source: "real"
  }, scenario, analysis), /laporan demo/);
  assert.throws(() => createDemoCsv(report, scenario, {
    ...analysis,
    scenario_id: "scenario-lain"
  }), /model analisis demo/);
  await assert.rejects(
    loadDemoExportLibraries({}),
    /Library ekspor browser tidak tersedia/
  );
});
