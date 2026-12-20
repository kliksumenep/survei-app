import fs from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";
import { DEMO_SCENARIO_CATALOG, prepareDemoScenario, analyzeDemoResponses } from "../assets/js/demo-scenarios.js";
import { createDemoReportDocument } from "../assets/js/demo-report-engine.js";
import { applyDemoReportDesign, createAcademicDesign } from "../assets/js/demo-report-designer.js";
import {
  REPORT_LAYOUT_DEFAULTS,
  REPORT_PALETTE_SURVEI_GREEN,
  REPORT_FONT_REGISTRY,
  hexToRgb,
  mixHex
} from "../assets/js/report-design-system.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outputPath = resolve(root, "reports/preview/survei-app-komponen-akademik-v1.pdf");
const dataset = JSON.parse(await fs.readFile(resolve(root, "assets/data/surveiapp_100_responden_sintetis.json"), "utf8"));
const masterConfig = JSON.parse(await fs.readFile(resolve(root, "supabase/seed/master-survei-10-01-akademik.json"), "utf8"));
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
const analysis = analyzeDemoResponses(scenario);
let report = createDemoReportDocument({
  scenario,
  analysis,
  templateType: "academic",
  generatedAt: "2026-12-20T02:40:00.000Z"
});
report = applyDemoReportDesign(report, createAcademicDesign());

async function readFont(weight) {
  const bytes = await fs.readFile(resolve(root, weight.path));
  return bytes.toString("base64");
}

const doc = new jsPDF({
  orientation: REPORT_LAYOUT_DEFAULTS.orientation,
  unit: REPORT_LAYOUT_DEFAULTS.unit,
  format: REPORT_LAYOUT_DEFAULTS.format,
  compress: true
});

async function registerFonts() {
  const entries = [
    [REPORT_FONT_REGISTRY.jakarta.regular, "PlusJakartaSans", "normal"],
    [REPORT_FONT_REGISTRY.jakarta.bold, "PlusJakartaSansBold", "normal"],
    [REPORT_FONT_REGISTRY.jakarta.extraBold, "PlusJakartaSansExtraBold", "normal"],
    [REPORT_FONT_REGISTRY.inter.regular, "Inter", "normal"],
    [REPORT_FONT_REGISTRY.inter.medium, "InterMedium", "normal"],
    [REPORT_FONT_REGISTRY.inter.bold, "InterBold", "normal"]
  ];
  for (const [weight, family, style] of entries) {
    doc.addFileToVFS(weight.file, await readFont(weight));
    doc.addFont(weight.file, family, style);
  }
}

await registerFonts();
const primary = hexToRgb(REPORT_PALETTE_SURVEI_GREEN.tokens.primary);
const mint = hexToRgb(REPORT_PALETTE_SURVEI_GREEN.tokens.mint);
const ink = hexToRgb(REPORT_PALETTE_SURVEI_GREEN.tokens.ink);
const sec = hexToRgb(REPORT_PALETTE_SURVEI_GREEN.tokens.sec);
const white = hexToRgb(REPORT_PALETTE_SURVEI_GREEN.tokens.white);

function addHeader(label) {
  doc.setFillColor(...primary);
  doc.rect(0, 0, 210, 9, "F");
  doc.setFont("PlusJakartaSansBold", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...white);
  doc.text("Survei App", 18, 6);
  doc.text(label, 192, 6, { align: "right" });
}

function addFooter(pageNumber) {
  doc.setDrawColor(...sec);
  doc.setLineWidth(0.2);
  doc.line(18, 281, 192, 281);
  doc.setFont("Inter", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...sec);
  doc.text("DATA SIMULASI", 18, 288);
  doc.text(`Halaman ${pageNumber} dari 3`, 192, 288, { align: "right" });
}

function addSectionTitle(title) {
  doc.setTextColor(...primary);
  doc.setFont("PlusJakartaSansExtraBold", "normal");
  doc.setFontSize(18);
  doc.text(title, 18, 34);
  doc.setDrawColor(...sec);
  doc.setLineWidth(0.2);
  doc.line(18, 38, 192, 38);
}

function addQuestionTitle(code, title, subtitle, y = 48) {
  doc.setFillColor(...primary);
  doc.roundedRect(18, y - 4, 9, 6, 1.5, 1.5, "F");
  doc.setTextColor(...white);
  doc.setFont("InterBold", "normal");
  doc.setFontSize(7.5);
  doc.text(code, 22.5, y, { align: "center" });
  doc.setTextColor(...ink);
  doc.setFont("PlusJakartaSansBold", "normal");
  doc.setFontSize(10.5);
  doc.text(title, 30, y);
  doc.setTextColor(...sec);
  doc.setFont("Inter", "normal");
  doc.setFontSize(7.5);
  doc.text(subtitle, 30, y + 6);
}

function addTable(head, body, startY, fontSize = 9.5) {
  autoTable(doc, {
    startY,
    head,
    body,
    theme: "grid",
    margin: { left: 18, right: 18 },
    headStyles: {
      fillColor: primary,
      textColor: white,
      font: "InterBold",
      fontStyle: "normal",
      fontSize,
      halign: "left"
    },
    bodyStyles: {
      font: "Inter",
      fontStyle: "normal",
      fontSize,
      textColor: ink,
      cellPadding: 2.5
    }
  });
  return doc.lastAutoTable.finalY;
}

function addBar(label, percentage, y, isLargest = false) {
  doc.setFont("Inter", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(...ink);
  doc.text(label, 18, y);
  doc.setFillColor(...mint);
  doc.rect(66, y - 3.2, 92, 4.5, "F");
  doc.setFillColor(...(isLargest
    ? primary
    : hexToRgb(mixHex(REPORT_PALETTE_SURVEI_GREEN.tokens.primary, REPORT_PALETTE_SURVEI_GREEN.tokens.white, 0.55))));
  doc.rect(66, y - 3.2, 92 * (percentage / 100), 4.5, "F");
  doc.setFont("InterBold", "normal");
  doc.text(`${percentage.toFixed(1).replace(".", ",")}%`, 160, y);
}

doc.setProperties({
  title: "Survei App — Uji Komponen PDF Akademik",
  subject: "Tahap 3 komponen visual",
  author: "Survei App"
});

addHeader("Laporan Akademik");
doc.setFillColor(...mint);
doc.roundedRect(18, 55, 174, 76, 3, 3, "F");
doc.setTextColor(...primary);
doc.setFont("PlusJakartaSansExtraBold", "normal");
doc.setFontSize(20);
doc.text("Pengalaman Pembelajaran", 105, 86, { align: "center" });
doc.text("Mahasiswa", 105, 98, { align: "center" });
doc.setFont("Inter", "normal");
doc.setFontSize(9.5);
doc.setTextColor(...sec);
doc.text("Penyelenggara   Survei App", 105, 112, { align: "center" });
doc.text("Jumlah responden   11", 105, 120, { align: "center" });
doc.setFillColor(...mint);
doc.roundedRect(18, 160, 174, 28, 3, 3, "F");
doc.setFillColor(...primary);
doc.rect(18, 160, 1.2, 28, "F");
doc.setTextColor(...ink);
doc.setFont("Inter", "normal");
doc.setFontSize(9);
doc.text("Data simulasi untuk demonstrasi. Hasil tidak berasal dari responden nyata.", 24, 171);
doc.text("Master M10-AKA-01 · 11 responden · 8 pertanyaan", 24, 179);
addFooter(1);

doc.addPage();
addHeader("Laporan Akademik");
addSectionTitle("Ringkasan dan KPI");
const yKpi = 52;
const kpiItems = [
  ["11", "Responden"],
  ["8", "Pertanyaan"],
  ["54,5%", "Memberi bintang 5"]
];
doc.setDrawColor(...sec);
doc.setLineWidth(0.2);
doc.line(18, yKpi, 192, yKpi);
doc.line(18, yKpi + 18, 192, yKpi + 18);
kpiItems.forEach((item, index) => {
  const x = 18 + (index * 58);
  if (index > 0) doc.line(x, yKpi + 3, x, yKpi + 15);
  doc.setTextColor(...primary);
  doc.setFont("PlusJakartaSansExtraBold", "normal");
  doc.setFontSize(18);
  doc.text(item[0], x + 4, yKpi + 10);
  doc.setTextColor(...sec);
  doc.setFont("Inter", "normal");
  doc.setFontSize(7.5);
  doc.text(item[1], x + 4, yKpi + 16);
});

doc.setFillColor(...mint);
doc.roundedRect(18, 78, 174, 18, 2, 2, "F");
doc.setFillColor(...primary);
doc.rect(18, 78, 1.2, 18, "F");
doc.setTextColor(...ink);
doc.setFont("Inter", "normal");
doc.setFontSize(9);
doc.text("Cara membaca hasil: n adalah jumlah responden yang menjawab.", 24, 86);
doc.text("Persentase pilihan ganda dihitung dari 11 responden.", 24, 92);

addQuestionTitle("P4", "Sumber belajar apa yang paling sering membantu Anda?", "Pilihan ganda · n = 11", 104);
const source = report.question_statistics.find(question =>
  question.title === "Sumber belajar apa yang paling sering membantu Anda?"
);
const sourceRows = (source?.distribution || []).map(item => [
  item.value,
  String(item.count),
  `${item.percentage.toFixed(1).replace(".", ",")}%`
]);
let tableY = addTable([["Pilihan", "Jumlah", "Persentase"]], sourceRows, 114);
tableY += 6;
const largest = Math.max(...(source?.distribution || []).map(item => item.percentage));
(source?.distribution || []).forEach((item, index) => {
  addBar(item.value, item.percentage, tableY + (index * 7), item.percentage === largest);
});
addFooter(2);

doc.addPage();
addHeader("Laporan Akademik");
addSectionTitle("Matriks dan Callout");
addQuestionTitle("P6", "Seberapa setuju Anda dengan pernyataan berikut?", "Matriks skala setuju · n = 11");

const matrix = report.question_statistics.find(question => question.type === "matrix");
const matrixOptions = ["Sangat tidak setuju", "Tidak setuju", "Netral", "Setuju", "Sangat setuju"];
const matrixRows = (matrix?.rows || []).map(row => [
  row.label,
  ...matrixOptions.map(option =>
    row.distribution.find(item => String(item.value).includes(option))?.count || 0
  )
]);
let matrixY = addTable(
  [["Pernyataan", ...matrixOptions]],
  matrixRows,
  62,
  7.5
);
matrixY += 8;
const segmentColors = [
  mixHex(REPORT_PALETTE_SURVEI_GREEN.tokens.sec, REPORT_PALETTE_SURVEI_GREEN.tokens.white, 0.55),
  "#CBD1DA",
  mixHex(REPORT_PALETTE_SURVEI_GREEN.tokens.sec, REPORT_PALETTE_SURVEI_GREEN.tokens.white, 0.55),
  mixHex(REPORT_PALETTE_SURVEI_GREEN.tokens.primary, REPORT_PALETTE_SURVEI_GREEN.tokens.white, 0.25),
  REPORT_PALETTE_SURVEI_GREEN.tokens.primary
];
(matrix?.rows || []).forEach((row, rowIndex) => {
  const counts = matrixOptions.map(option =>
    row.distribution.find(item => String(item.value).includes(option))?.count || 0
  );
  const total = counts.reduce((sum, count) => sum + count, 0) || 1;
  let x = 66;
  doc.setFont("Inter", "normal");
  doc.setFontSize(7);
  doc.setTextColor(...ink);
  doc.text(doc.splitTextToSize(row.label, 44), 18, matrixY + (rowIndex * 10));
  counts.forEach((count, index) => {
    const width = 126 * (count / total);
    if (!width) return;
    doc.setFillColor(...hexToRgb(segmentColors[index]));
    doc.rect(x, matrixY - 3.2 + (rowIndex * 10), width, 4.5, "F");
    if (count > 0) {
      doc.setFont("InterBold", "normal");
      doc.setFontSize(7);
      doc.setTextColor(...(index === 4 ? white : ink));
      doc.text(String(count), x + (width / 2), matrixY + (rowIndex * 10), { align: "center" });
    }
    x += width;
  });
});

matrixY += (matrix?.rows?.length || 0) * 10 + 8;
doc.setFillColor(...mint);
doc.roundedRect(18, matrixY, 174, 18, 2, 2, "F");
doc.setFillColor(...primary);
doc.rect(18, matrixY, 1.2, 18, "F");
doc.setTextColor(...ink);
doc.setFont("Inter", "normal");
doc.setFontSize(9);
doc.text("Callout: 6 dari 11 responden tidak setuju atau sangat tidak setuju.", 24, matrixY + 8);
doc.text("Temuan matriks digunakan untuk evaluasi umpan balik dan materi.", 24, matrixY + 14);
addFooter(3);

await fs.mkdir(dirname(outputPath), { recursive: true });
await fs.writeFile(outputPath, Buffer.from(doc.output("arraybuffer")));
console.log(JSON.stringify({
  path: outputPath,
  bytes: (await fs.stat(outputPath)).size,
  pages: doc.getNumberOfPages(),
  source: "M10-AKA-01 · 645ddafc-8cbb-5558-b1f8-4b714a5315c1",
  respondents: 11,
  questions: 8
}, null, 2));
