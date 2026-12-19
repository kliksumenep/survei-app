import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { DEMO_DATASET_URL, DEMO_DISCLAIMER } from "./demo-dataset.js";
import {
  analyzeDemoResponses,
  DEMO_SCENARIO_CATALOG,
  prepareDemoScenario
} from "./demo-scenarios.js";
import {
  createDemoReportDocument,
  defaultDemoReportTemplate,
  DEMO_REPORT_ENGINE_VERSION,
  DEMO_REPORT_SCHEMA_VERSION,
  DEMO_REPORT_TEMPLATE_TYPES,
  editDemoReportNarrative
} from "./demo-report-engine.js";

const dataset = JSON.parse(await readFile(DEMO_DATASET_URL, "utf8"));

function prepare(key) {
  const definition = DEMO_SCENARIO_CATALOG[key];
  const config = {
    schemaVersion: 2,
    survey: { category: definition.masterCategory },
    questions: [{
      questionId: "q-scale",
      title: "Bagaimana penilaian Anda?",
      type: "scale",
      required: true,
      typeSettings: {
        scale: {
          options: ["1 · Rendah", "2 · Sedang", "3 · Tinggi"],
          min: 1,
          max: 3
        }
      }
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
  return { scenario, analysis: analyzeDemoResponses(scenario) };
}

function getSection(report, sectionId) {
  const section = report.sections.find(item => item.id === sectionId);
  assert.ok(section, `missing section ${sectionId}`);
  return section;
}

test("academic and professional templates expose their distinct required report structures", () => {
  const academicInput = prepare("akademik");
  const academic = createDemoReportDocument({
    ...academicInput,
    generatedAt: "2026-12-19T04:00:00.000Z"
  });
  const professionalInput = prepare("bisnis");
  const professional = createDemoReportDocument({
    ...professionalInput,
    generatedAt: "2026-12-19T04:00:00.000Z"
  });

  assert.equal(defaultDemoReportTemplate(academicInput.scenario), "academic");
  assert.equal(defaultDemoReportTemplate(professionalInput.scenario), "professional");
  assert.equal(academic.template.id, DEMO_REPORT_TEMPLATE_TYPES.ACADEMIC);
  assert.equal(professional.template.id, DEMO_REPORT_TEMPLATE_TYPES.PROFESSIONAL);
  assert.ok(academic.sections.some(section => section.id === "introduction" && section.required));
  assert.ok(academic.sections.some(section => section.id === "limitations" && section.required));
  assert.ok(!academic.sections.some(section => section.id === "action_plan"));
  assert.ok(professional.sections.some(section => section.id === "key_findings" && section.required));
  assert.ok(professional.sections.some(section => section.id === "conclusion" && section.required));
  assert.ok(professional.sections.some(section => section.id === "action_plan" && !section.required));
  assert.ok(professional.sections.some(section => section.id === "purpose_scope"));
});

test("report metadata, profiles, tables, charts, and findings reuse computed demo analysis", () => {
  const { scenario, analysis } = prepare("akademik");
  const report = createDemoReportDocument({
    scenario,
    analysis,
    metadata: {
      organization: "Contoh Institusi",
      author: "Tim Evaluasi",
      surveyPeriod: "Simulasi 2026"
    },
    generatedAt: "2026-12-19T04:00:00.000Z"
  });
  const profileSection = getSection(report, "respondent_profile");
  const resultSection = getSection(report, "results");
  const summarySection = getSection(report, "executive_summary");
  const cover = getSection(report, "cover");

  assert.equal(report.report_schema_version, DEMO_REPORT_SCHEMA_VERSION);
  assert.equal(report.report_engine_version, DEMO_REPORT_ENGINE_VERSION);
  assert.equal(report.data_status, "SYNTHETIC_DEMO_ONLY");
  assert.equal(report.presentation.disclaimer, DEMO_DISCLAIMER);
  assert.equal(cover.content.disclaimer, DEMO_DISCLAIMER);
  assert.equal(cover.content.platform_identity, "Survei App");
  assert.ok(report.sections.every(section => section.disclaimer === DEMO_DISCLAIMER));
  assert.equal(cover.content.organization, "Contoh Institusi");
  assert.equal(cover.content.report_date, "2026-12-19");
  assert.equal(report.response_count, analysis.response_count);
  assert.deepEqual(summarySection.content.findings, analysis.findings);
  assert.deepEqual(resultSection.content.statistics, analysis.questions);
  assert.deepEqual(resultSection.content.cross_tabs, analysis.cross_tabs);
  assert.deepEqual(profileSection.content.distributions, analysis.profile_distributions);
  assert.equal(
    resultSection.content.charts[0].data,
    resultSection.content.statistics[0].distribution
  );
  assert.equal(
    profileSection.content.distributions[0].distribution.reduce((sum, item) => sum + item.count, 0),
    profileSection.content.distributions[0].valid_response_count
  );
  assert.equal(getSection(report, "methodology").content.collection_period, "Simulasi 2026");
  assert.equal(getSection(report, "interpretation").content.ai_interpretation, null);
});

test("editable report narrative is isolated from analysis numbers and source responses", () => {
  const { scenario, analysis } = prepare("akademik");
  const report = createDemoReportDocument({ scenario, analysis });
  const originalStats = structuredClone(report.question_statistics);
  const originalAnalysis = structuredClone(analysis.questions);
  const edited = editDemoReportNarrative(report, "conclusion", "Catatan penyunting.");

  assert.equal(getSection(edited, "conclusion").narrative, "Catatan penyunting.");
  assert.equal(getSection(report, "conclusion").narrative, "");
  assert.deepEqual(edited.question_statistics, originalStats);
  assert.deepEqual(analysis.questions, originalAnalysis);
  assert.equal(edited.source_response_ids.length, analysis.response_count);
  assert.throws(() => editDemoReportNarrative(report, "results", "Ubah rata-rata"), /tidak menyediakan/);
  assert.throws(() => editDemoReportNarrative(report, "conclusion", "x".repeat(10001)), /maksimal 10.000/);
});

test("report engine rejects real, incomplete, and cross-scenario analysis inputs", () => {
  const { scenario, analysis } = prepare("bisnis");
  assert.throws(() => createDemoReportDocument({
    scenario,
    analysis: { ...analysis, data_source: "real" }
  }), /hasil analisis demo yang cocok dan lengkap/);
  assert.throws(() => createDemoReportDocument({
    scenario,
    analysis: { ...analysis, scenario_id: "another-scenario" }
  }), /hasil analisis demo yang cocok dan lengkap/);
  assert.throws(() => createDemoReportDocument({
    scenario,
    analysis: { ...analysis, profile_distributions: undefined }
  }), /hasil analisis demo yang cocok dan lengkap/);
  assert.throws(() => createDemoReportDocument({
    scenario,
    analysis,
    templateType: "invented"
  }), /Template laporan tidak dikenal/);
});
