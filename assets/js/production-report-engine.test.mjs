import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createProductionReportDocument,
  prepareProductionReportResponses,
  PRODUCTION_DATA_SOURCE,
  PRODUCTION_DATA_STATUS,
  PRODUCTION_REPORT_DISCLAIMER
} from "./production-report-engine.js";

function makeProject(overrides = {}) {
  return {
    id: "11111111-1111-4111-8111-111111111111",
    title: "Survei Kepuasan",
    description: "Survei produksi",
    category: "business",
    latestPublishedVersionId: "22222222-2222-4222-8222-222222222222",
    latestVersionNumber: 2,
    versions: [{
      id: "22222222-2222-4222-8222-222222222222",
      versionNumber: 2,
      snapshot: {
        schemaVersion: 2,
        survey: { title: "Survei Kepuasan" },
        questions: [{
          questionId: "q-satisfaction",
          title: "Seberapa puas Anda?",
          type: "radio",
          required: true,
          typeSettings: { radio: { options: ["Puasa", "Cukup", "Tidak puas"] } }
        }]
      }
    }],
    ...overrides
  };
}

function makeResponses(count = 3) {
  return Array.from({ length: count }, (_, index) => ({
    id: `response-${index + 1}`,
    survey_version_id: "22222222-2222-4222-8222-222222222222",
    submitted_at: "2026-12-19T10:00:00Z",
    version_number: 2,
    answers: {
      "q-satisfaction": index === 0 ? "Puasa" : index === 1 ? "Cukup" : "Tidak puas"
    }
  }));
}

test("production report uses only the active snapshot and real responses", () => {
  const project = makeProject();
  const responses = [
    ...makeResponses(3),
    {
      id: "old-response",
      survey_version_id: "old-version",
      answers: { "q-satisfaction": "Tidak relevan" }
    }
  ];
  const prepared = prepareProductionReportResponses(project, responses);
  assert.equal(prepared.status, "ready");
  assert.equal(prepared.responses.length, 3);

  const report = createProductionReportDocument(project, responses);
  assert.equal(report.data_source, PRODUCTION_DATA_SOURCE);
  assert.equal(report.data_status, PRODUCTION_DATA_STATUS);
  assert.equal(report.presentation.disclaimer, PRODUCTION_REPORT_DISCLAIMER);
  assert.equal(report.response_count, 3);
  assert.deepEqual(report.source_response_ids, ["response-1", "response-2", "response-3"]);
  assert.equal(report.question_statistics[0].valid_response_count, 3);
  assert.deepEqual(
    report.question_statistics[0].distribution.map(item => item.value),
    ["Puasa", "Cukup", "Tidak puas"]
  );
  assert.ok(report.findings.length > 0);
  assert.deepEqual(report.recommendations, []);
  assert.equal(report.sections.some(section => section.id === "appendices"), true);
});

test("production checkbox findings use the highest valid selection count", () => {
  const options = ["Platform pembelajaran", "Belajar bersama teman", "Diskusi kelas", "Bahan bacaan"];
  const checkboxProject = makeProject({
    versions: [{
      id: "22222222-2222-4222-8222-222222222222",
      versionNumber: 2,
      snapshot: {
        schemaVersion: 2,
        survey: { title: "Survei Kepuasan" },
        questions: [{
          questionId: "q-sources",
          title: "Sumber belajar",
          type: "checkbox",
          required: false,
          typeSettings: { checkbox: { options } }
        }]
      }
    }]
  });
  const responses = Array.from({ length: 11 }, (_, index) => ({
    id: `checkbox-response-${index + 1}`,
    survey_version_id: checkboxProject.latestPublishedVersionId,
    answers: {
      "q-sources": index < 7
        ? ["Platform pembelajaran"]
        : index < 9
          ? ["Belajar bersama teman"]
          : ["Diskusi kelas"]
    }
  }));
  const report = createProductionReportDocument(checkboxProject, responses);
  const checkboxResult = report.question_statistics[0];
  assert.equal(checkboxResult.valid_response_count, 11);
  assert.equal(
    checkboxResult.distribution.find(item => item.value === "Platform pembelajaran").count,
    7
  );
  assert.equal(report.findings[0].text.includes('"Platform pembelajaran" paling banyak dipilih (7 dari 11 jawaban'), true);

  const tieResponses = Array.from({ length: 11 }, (_, index) => ({
    ...responses[index],
    answers: {
      "q-sources": [options[index % 3]]
    }
  }));
  const tieReport = createProductionReportDocument(checkboxProject, tieResponses);
  assert.equal(
    tieReport.findings[0].text.includes(`"${options[0]}" paling banyak dipilih (4 dari 11 jawaban`),
    true
  );

  const invalidResponses = responses.map(response => ({
    ...response,
    answers: { "q-sources": ["Opsi tidak valid"] }
  }));
  const invalidReport = createProductionReportDocument(checkboxProject, invalidResponses);
  assert.equal(invalidReport.question_statistics[0].valid_response_count, 0);
  assert.equal(invalidReport.findings.length, 0);

  const emptyReport = createProductionReportDocument(checkboxProject, []);
  assert.equal(emptyReport.question_statistics.length, 1);
  assert.equal(emptyReport.question_statistics[0].valid_response_count, 0);
  assert.equal(emptyReport.response_count, 0);
  assert.equal(emptyReport.findings.length, 0);
});

test("production report explicitly reports missing publication or responses", () => {
  const unpublished = makeProject({ latestPublishedVersionId: null, versions: [] });
  const report = createProductionReportDocument(unpublished, []);
  assert.equal(report.status, "not_published");
  assert.equal(report.response_count, 0);
  assert.match(report.status_message, /belum memiliki versi aktif/);

  const noResponses = createProductionReportDocument(makeProject(), []);
  assert.equal(noResponses.status, "no_responses");
  assert.equal(noResponses.response_count, 0);
  assert.ok(noResponses.sections.length >= 5);
  assert.match(noResponses.status_message, /Belum ada respons tersimpan/);
});

test("production analysis rejects demo-shaped responses and does not mix old snapshots", () => {
  const project = makeProject();
  const responses = [{
    id: "demo-shaped",
    survey_version_id: project.latestPublishedVersionId,
    data_source: "synthetic_demo",
    data_status: "SYNTHETIC_DEMO_ONLY",
    answers: { "q-satisfaction": "Puasa" }
  }];
  const report = createProductionReportDocument(project, responses);
  assert.equal(report.response_count, 1);
  assert.equal(report.data_status, "REAL_SURVEY");
  const oldOnly = [{
    id: "old",
    survey_version_id: "old-version",
    answers: { "q-satisfaction": "Puasa" }
  }];
  assert.equal(createProductionReportDocument(project, oldOnly).response_count, 0);
});

test("production report exports to PDF, XLSX, and CSV without synthetic disclaimer", async () => {
  const project = makeProject();
  const responses = makeResponses(3);
  const report = createProductionReportDocument(project, responses);
  const scenario = { ...project, realResponses: responses };
  const analysis = {
    response_count: report.response_count,
    questions: report.question_statistics
  };
  const exportEngine = await import("./demo-export-engine.js");

  const csv = exportEngine.createDemoCsv(report, scenario, analysis);
  assert.equal(csv.data.includes("SYNTHETIC_DEMO_ONLY"), false);
  assert.match(csv.data, /REAL_SURVEY/);
  assert.equal(csv.data.includes("DATA SIMULASI SURVEI"), false);

  const excelModule = await import("exceljs");
  const ExcelJS = excelModule.default || excelModule;
  const xlsx = await exportEngine.createDemoXlsx(report, scenario, analysis, { ExcelJS });
  assert.ok(xlsx.data.byteLength > 500);

  const { jsPDF } = await import("jspdf");
  const pdf = await exportEngine.createDemoPdf(report, scenario, analysis, { jsPDF });
  const bytes = pdf.data instanceof Blob
    ? new Uint8Array(await pdf.data.arrayBuffer())
    : new Uint8Array(pdf.data);
  assert.equal(Buffer.from(bytes.subarray(0, 5)).toString("ascii"), "%PDF-");
});
