import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DEMO_REPORT_DESIGN_STORAGE_KEY,
  applyDemoReportDesign,
  createAcademicDesign,
  createDefaultSurveiAppDesign,
  createProfessionalDesign,
  deleteDemoReportDesign,
  duplicateDemoReportDesign,
  normalizeDemoReportDesign,
  persistDemoReportDesignTemplates,
  readDemoReportDesignTemplates,
  resetDemoReportDesign,
  saveDemoReportDesign,
  readProjectReportDesign,
  saveProjectReportDesign,
  resetProjectReportDesign,
  updateDemoReportDesignValue
} from "./demo-report-designer.js";

function memoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); }
  };
}

test("default Survei App, academic, and professional designs are distinct built-ins", () => {
  const defaultDesign = createDefaultSurveiAppDesign();
  const academic = createAcademicDesign();
  const professional = createProfessionalDesign();
  assert.equal(defaultDesign.identity.institutionName, "Survei App");
  assert.equal(defaultDesign.design.primaryColor, "#176B55");
  assert.equal(defaultDesign.design.accentColor, "#E7F5EF");
  assert.equal(academic.baseTemplate, "academic");
  assert.equal(professional.baseTemplate, "professional");
  assert.equal(academic.custom, false);
});

test("legacy built-in report colors are normalized to the green identity", () => {
  const normalized = normalizeDemoReportDesign({
    ...createDefaultSurveiAppDesign(),
    custom: true,
    design: {
      ...createDefaultSurveiAppDesign().design,
      primaryColor: "#152D50",
      accentColor: "#16A6C5"
    }
  });
  assert.equal(normalized.design.primaryColor, "#176B55");
  assert.equal(normalized.design.accentColor, "#E7F5EF");
});

test("custom institution identity and design are normalized and validated", () => {
  const custom = normalizeDemoReportDesign({
    ...createDefaultSurveiAppDesign(),
    id: "custom-institution",
    name: "Template Institusi",
    custom: true,
    identity: {
      institutionName: "Dinas Contoh",
      address: "Jl. Contoh 1",
      website: "https://contoh.id",
      contact: "contoh@contoh.id",
      authorName: "Analis Contoh",
      authorPosition: "Kepala Riset",
      logoUrl: "data:image/png;base64,AA=="
    },
    design: {
      ...createDefaultSurveiAppDesign().design,
      primaryColor: "#123456",
      accentColor: "#AB12CD",
      header: false,
      footer: true,
      confidentialityLabel: true
    },
    components: { ...createDefaultSurveiAppDesign().components, cover: false }
  });
  assert.equal(custom.identity.institutionName, "Dinas Contoh");
  assert.equal(custom.design.primaryColor, "#123456");
  assert.equal(custom.design.accentColor, "#AB12CD");
  assert.equal(custom.components.cover, false);
  assert.equal(custom.components.methodology, true);
  assert.equal(custom.components.conclusion, true);
  assert.throws(() => normalizeDemoReportDesign({
    ...custom,
    name: ""
  }), /Nama template/);
});

test("custom templates persist locally, duplicate, reopen, and delete without built-ins", () => {
  const storage = memoryStorage();
  const custom = saveDemoReportDesign({
    ...createDefaultSurveiAppDesign(),
    id: "custom-local",
    name: "Template Lokal",
    custom: true,
    identity: { ...createDefaultSurveiAppDesign().identity, institutionName: "Institusi Lokal" }
  }, storage);
  assert.equal(custom.id, "custom-local");
  const reopened = readDemoReportDesignTemplates(storage);
  assert.ok(reopened.some(template => template.id === "custom-local"));

  const duplicate = duplicateDemoReportDesign(custom);
  assert.ok(duplicate.custom);
  assert.match(duplicate.name, /Salinan/);
  saveDemoReportDesign(duplicate, storage);
  assert.ok(readDemoReportDesignTemplates(storage).some(template => template.id === duplicate.id));

  deleteDemoReportDesign(duplicate.id, storage);
  assert.ok(!readDemoReportDesignTemplates(storage).some(template => template.id === duplicate.id));
  assert.equal(readDemoReportDesignTemplates(storage).length, 4);
  assert.throws(() => deleteDemoReportDesign("builtin-survei-app", storage), /bawaan/);
});

test("text input updates preserve nested identity values and do not alter report statistics", () => {
  const base = createDefaultSurveiAppDesign();
  assert.equal(updateDemoReportDesignValue(base, "name", "").name, "");
  const withName = updateDemoReportDesignValue(base, "identity.institutionName", "Institusi Dua Kata");
  const withAddress = updateDemoReportDesignValue(withName, "identity.address", "Jl. Tengah, Nomor 12");
  const withAuthor = updateDemoReportDesignValue(withAddress, "identity.authorName", "Nama Penyusun");
  const withPosition = updateDemoReportDesignValue(withAuthor, "identity.authorPosition", "Kepala Riset");
  const confidentiality = updateDemoReportDesignValue(withPosition, "design.confidentialityText", "RAHASIA INTERNAL");

  assert.equal(confidentiality.identity.institutionName, "Institusi Dua Kata");
  assert.equal(confidentiality.identity.address, "Jl. Tengah, Nomor 12");
  assert.equal(confidentiality.identity.authorName, "Nama Penyusun");
  assert.equal(confidentiality.identity.authorPosition, "Kepala Riset");
  assert.equal(confidentiality.design.confidentialityText, "RAHASIA INTERNAL");
  assert.throws(() => updateDemoReportDesignValue(base, "answers.invalid", "ubah"), /Field desain tidak dikenal/);
});

test("project-specific local designs isolate surveys and reset independently", () => {
  const storage = memoryStorage();
  const projectA = "11111111-1111-4111-8111-111111111111";
  const projectB = "22222222-2222-4222-8222-222222222222";
  const designA = normalizeDemoReportDesign({
    ...createDefaultSurveiAppDesign(),
    id: "custom-project-a",
    name: "Desain Proyek A",
    custom: true,
    identity: { ...createDefaultSurveiAppDesign().identity, institutionName: "Institusi A" }
  });
  const designB = normalizeDemoReportDesign({
    ...createDefaultSurveiAppDesign(),
    id: "custom-project-b",
    name: "Desain Proyek B",
    custom: true,
    identity: { ...createDefaultSurveiAppDesign().identity, institutionName: "Institusi B" }
  });

  saveProjectReportDesign(projectA, designA, storage);
  saveProjectReportDesign(projectB, designB, storage);
  assert.equal(readProjectReportDesign(projectA, storage).identity.institutionName, "Institusi A");
  assert.equal(readProjectReportDesign(projectB, storage).identity.institutionName, "Institusi B");

  resetProjectReportDesign(projectA, storage);
  assert.equal(readProjectReportDesign(projectA, storage), null);
  assert.equal(readProjectReportDesign(projectB, storage).identity.institutionName, "Institusi B");
});

test("reset restores built-in and applying design never changes report statistics", () => {
  const reset = resetDemoReportDesign("builtin-academic");
  assert.equal(reset.id, "builtin-academic");
  assert.equal(reset.baseTemplate, "academic");

  const report = {
    sections: [
      { id: "cover", disclaimer: "demo" },
      { id: "methodology", disclaimer: "demo" },
      { id: "results", disclaimer: "demo" },
      { id: "conclusion", disclaimer: "demo" },
      { id: "recommendations", disclaimer: "demo" },
      { id: "limitations", disclaimer: "demo" }
    ],
    question_statistics: [{ valid_response_count: 20, distribution: [{ count: 12, percentage: 60 }] }],
    cross_tabs: [{ denominator: 20 }],
    findings: [{ text: "Temuan tetap" }],
    recommendations: [{ text: "Saran tetap" }]
  };
  const originalStats = structuredClone(report.question_statistics);
  const custom = normalizeDemoReportDesign({
    ...createDefaultSurveiAppDesign(),
    id: "custom-isolation",
    name: "Isolasi",
    custom: true,
    components: { ...createDefaultSurveiAppDesign().components, cover: false, charts: false }
  });
  const designed = applyDemoReportDesign(report, custom);
  assert.ok(!designed.sections.some(section => section.id === "cover"));
  assert.ok(designed.sections.some(section => section.id === "methodology"));
  assert.deepEqual(designed.question_statistics, originalStats);
  assert.deepEqual(designed.cross_tabs, report.cross_tabs);
  assert.deepEqual(designed.findings, report.findings);
  assert.equal(report.question_statistics[0].valid_response_count, 20);
});
