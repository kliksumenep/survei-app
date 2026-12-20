import fs from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { jsPDF } from "jspdf";
import {
  REPORT_LAYOUT_DEFAULTS,
  REPORT_PALETTE_SURVEI_GREEN,
  REPORT_FONT_REGISTRY,
  buildSurveiGreenDerivedColors,
  getSurveiGreenContrastChecks
} from "../assets/js/report-design-system.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outputPath = resolve(root, "reports/preview/survei-app-token-font-test.pdf");
const palette = REPORT_PALETTE_SURVEI_GREEN;
const derived = buildSurveiGreenDerivedColors();

async function readBase64(relativePath) {
  const bytes = await fs.readFile(resolve(root, relativePath));
  return bytes.toString("base64");
}

const jakarta = await readBase64(REPORT_FONT_REGISTRY.jakarta.extraBold.path);
const inter = await readBase64(REPORT_FONT_REGISTRY.inter.regular.path);

const doc = new jsPDF({
  orientation: REPORT_LAYOUT_DEFAULTS.orientation,
  unit: REPORT_LAYOUT_DEFAULTS.unit,
  format: REPORT_LAYOUT_DEFAULTS.format,
  compress: true
});

doc.setProperties({
  title: "Survei App — Uji Font dan Warna",
  subject: "PDF uji token desain",
  author: "Survei App"
});

doc.addFileToVFS(REPORT_FONT_REGISTRY.jakarta.extraBold.file, jakarta);
doc.addFont(
  REPORT_FONT_REGISTRY.jakarta.extraBold.file,
  "PlusJakartaSansExtraBold",
  "normal"
);
doc.addFont(
  REPORT_FONT_REGISTRY.jakarta.extraBold.file,
  "PlusJakartaSansExtraBold",
  "normal"
);

doc.addFileToVFS(REPORT_FONT_REGISTRY.inter.regular.file, inter);
doc.addFont(
  REPORT_FONT_REGISTRY.inter.regular.file,
  "Inter",
  "normal"
);

const primary = [23, 107, 85];
const mint = [231, 245, 239];
const white = [255, 255, 255];
const ink = [24, 34, 48];
const sec = [100, 116, 139];

doc.setFillColor(...primary);
doc.rect(0, 0, 210, REPORT_LAYOUT_DEFAULTS.topBandHeight, "F");

doc.setFont("PlusJakartaSansExtraBold", "normal");
doc.setFontSize(8);
doc.setTextColor(...white);
doc.text("Survei App", 18, 6);
doc.text("Uji Sistem Laporan", 192, 6, { align: "right" });

doc.setTextColor(...primary);
doc.setFontSize(18);
doc.text("Uji Font dan Token Warna", 18, 34);

doc.setDrawColor(...sec);
doc.setLineWidth(0.15);
doc.line(18, 38, 192, 38);

doc.setTextColor(...ink);
doc.setFont("Inter", "normal");
doc.setFontSize(10);
doc.text("Plus Jakarta Sans digunakan untuk judul.", 18, 50);
doc.text("Inter digunakan untuk isi dan keterangan.", 18, 58);

doc.setFillColor(...mint);
doc.roundedRect(18, 68, 174, 28, 3, 3, "F");
doc.setTextColor(...primary);
doc.setFont("Inter", "normal");
doc.setFontSize(9);
doc.text("Palet aktif: Survei Green", 24, 78);
doc.text("Primary #176B55  •  Mint #E7F5EF  •  Ink #182230  •  Secondary #64748B", 24, 86);

doc.setFont("Inter", "normal");
doc.setFontSize(9);
doc.setTextColor(...ink);
doc.text(`Primary 55%: ${derived.primary55}`, 18, 110);
doc.text(`Primary 25%: ${derived.primary25}`, 18, 118);
doc.text(`Secondary 55%: ${derived.sec55}`, 18, 126);
doc.text(`Ink 12%: ${derived.ink12}`, 18, 134);
doc.text(`Ink 3%: ${derived.ink3}`, 18, 142);

doc.setFillColor(247, 249, 252);
doc.roundedRect(18, 152, 174, 48, 3, 3, "F");
doc.setFontSize(8);
getSurveiGreenContrastChecks().forEach((check, index) => {
  const y = 162 + (index * 7);
  doc.text(
    `${check.name}: ${check.ratio.toFixed(1)}:1  -  ${check.passes ? "LOLOS" : "GAGAL"}`,
    24,
    y
  );
});

doc.setDrawColor(...sec);
doc.setLineWidth(0.2);
doc.line(18, 270, 192, 270);
doc.setFont("Inter", "normal");
doc.setFontSize(8);
doc.setTextColor(...sec);
doc.text("DATA UJI SISTEM", 18, 278);
doc.text("Halaman 1 dari 1", 192, 278, { align: "right" });

await fs.mkdir(dirname(outputPath), { recursive: true });
await fs.writeFile(outputPath, Buffer.from(doc.output("arraybuffer")));

console.log(JSON.stringify({
  path: outputPath,
  bytes: (await fs.stat(outputPath)).size,
  palette: palette.tokens,
  derived,
  contrast: getSurveiGreenContrastChecks().map(check => ({
    name: check.name,
    ratio: Number(check.ratio.toFixed(2)),
    passes: check.passes
  })),
  fonts: {
    jakarta: REPORT_FONT_REGISTRY.jakarta,
    inter: REPORT_FONT_REGISTRY.inter
  }
}, null, 2));
