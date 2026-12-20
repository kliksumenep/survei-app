import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { jsPDF } from "jspdf";
import {
  REPORT_PALETTE_SURVEI_GREEN,
  REPORT_PALETTE_SLOTS,
  REPORT_FONT_REGISTRY,
  mixHex,
  buildSurveiGreenDerivedColors,
  getContrastRatio,
  getSurveiGreenContrastChecks
} from "./report-design-system.js";

test("Survei Green has five tokens and five palette slots", () => {
  assert.deepEqual(REPORT_PALETTE_SURVEI_GREEN.tokens, {
    primary: "#176B55",
    mint: "#E7F5EF",
    white: "#FFFFFF",
    ink: "#182230",
    sec: "#64748B"
  });
  assert.equal(REPORT_PALETTE_SLOTS.length, 5);
  assert.equal(REPORT_PALETTE_SLOTS.filter(Boolean).length, 1);
});

test("mix produces the approved derived Survei Green colors", () => {
  assert.equal(mixHex("#176B55", "#FFFFFF", 0.55), "#7FAEA2");
  assert.equal(mixHex("#176B55", "#FFFFFF", 0.25), "#C5DAD5");
  assert.equal(mixHex("#64748B", "#FFFFFF", 0.55), "#AAB3BF");
  assert.equal(mixHex("#182230", "#FFFFFF", 0.12), "#E3E4E6");
  assert.equal(mixHex("#182230", "#FFFFFF", 0.03), "#F8F8F9");
  assert.deepEqual(buildSurveiGreenDerivedColors(), {
    primary55: "#7FAEA2",
    primary25: "#C5DAD5",
    sec55: "#AAB3BF",
    ink12: "#E3E4E6",
    ink3: "#F8F8F9"
  });
});

test("all active Survei Green contrast pairs pass 4.5 to 1", () => {
  const checks = getSurveiGreenContrastChecks();
  assert.equal(checks.length, 6);
  checks.forEach(check => {
    assert.equal(check.passes, true, `${check.name}: ${check.ratio}`);
  });
  assert.ok(getContrastRatio("#FFFFFF", "#176B55") >= 6.4);
  assert.ok(getContrastRatio("#182230", "#E7F5EF") >= 14);
});

test("PDF font registration embeds Plus Jakarta Sans and Inter", async () => {
  const jakartaBytes = await readFile(REPORT_FONT_REGISTRY.jakarta.extraBold.path);
  const interBytes = await readFile(REPORT_FONT_REGISTRY.inter.regular.path);
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  doc.addFileToVFS(REPORT_FONT_REGISTRY.jakarta.extraBold.file, jakartaBytes.toString("base64"));
  doc.addFont(REPORT_FONT_REGISTRY.jakarta.extraBold.file, REPORT_FONT_REGISTRY.jakarta.family, "normal");
  doc.addFont(REPORT_FONT_REGISTRY.jakarta.extraBold.file, REPORT_FONT_REGISTRY.jakarta.family, "bold");
  doc.addFileToVFS(REPORT_FONT_REGISTRY.inter.regular.file, interBytes.toString("base64"));
  doc.addFont(REPORT_FONT_REGISTRY.inter.regular.file, REPORT_FONT_REGISTRY.inter.family, "normal");

  doc.setFont(REPORT_FONT_REGISTRY.jakarta.family, "bold");
  doc.text("Uji Plus Jakarta Sans", 20, 20);
  doc.setFont(REPORT_FONT_REGISTRY.inter.family, "normal");
  doc.text("Uji Inter", 20, 30);

  const pdf = doc.output();
  assert.match(pdf, /FontFile2/);
  assert.equal(doc.getFontList()[REPORT_FONT_REGISTRY.jakarta.family].length >= 1, true);
  assert.equal(doc.getFontList()[REPORT_FONT_REGISTRY.inter.family].length >= 1, true);
});
