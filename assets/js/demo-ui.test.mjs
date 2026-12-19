import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { DEMO_DATASET_URL, DEMO_DISCLAIMER } from "./demo-dataset.js";
import {
  createDemoUiModel,
  DEMO_EXPORT_ACTIONS,
  demoReportExportPayload,
  DEMO_UI_TABS,
  getDemoCardState,
  getDemoPageState
} from "./demo-ui.js";
import { DEMO_SCENARIO_CATALOG, prepareDemoScenario } from "./demo-scenarios.js";
import { createDefaultSurveiAppDesign, applyDemoReportDesign } from "./demo-report-designer.js";

const dataset = JSON.parse(await readFile(DEMO_DATASET_URL, "utf8"));

function makeReadyScenario() {
  const definition = DEMO_SCENARIO_CATALOG.akademik;
  const config = {
    schemaVersion: 2,
    survey: { category: "academic" },
    questions: [{
      questionId: "q-scale",
      title: "Bagaimana pengalaman belajar?",
      type: "scale",
      required: true,
      typeSettings: { scale: { options: ["1 · Rendah", "2 · Sedang", "3 · Tinggi"] } }
    }]
  };
  return prepareDemoScenario({
    dataset,
    scenarioKey: "akademik",
    master: {
      id: definition.masterId,
      code: definition.masterCode,
      category: definition.masterCategory,
      status: "published"
    },
    version: {
      id: definition.snapshotVersionId,
      template_id: definition.masterId,
      version_number: definition.snapshotVersionNumber,
      config
    }
  });
}

test("UI card and page states distinguish loading, error, empty, ready, and blocked UMKM", () => {
  assert.equal(getDemoPageState({ loading: true, items: [1] }), "loading");
  assert.equal(getDemoPageState({ error: "Gagal memuat" }), "error");
  assert.equal(getDemoPageState({ items: [] }), "empty");
  assert.equal(getDemoPageState({ items: [1] }), "ready");
  assert.equal(getDemoCardState("akademik", { loading: true }).state, "loading");
  assert.equal(getDemoCardState("akademik", { error: "snapshot gagal" }).state, "error");
  const umkm = getDemoCardState("umkm");
  assert.equal(umkm.state, "not_ready");
  assert.equal(umkm.label, "Belum Siap");
  assert.equal(umkm.disabled, true);
  assert.match(umkm.reason, /draft.*textarea/);
});

test("every UI tab and exported report carries the complete simulation disclaimer", () => {
  assert.equal(DEMO_UI_TABS.length, 5);
  assert.ok(DEMO_UI_TABS.every(tab => tab.disclaimer === DEMO_DISCLAIMER));
  const model = createDemoUiModel(makeReadyScenario());
  const payload = demoReportExportPayload(model.report);
  assert.equal(payload.disclaimer, DEMO_DISCLAIMER);
  assert.equal(payload.presentation.disclaimer, DEMO_DISCLAIMER);
  assert.equal(payload.badge, "DATA SIMULASI");
  assert.ok(payload.sections.every(section => section.disclaimer === DEMO_DISCLAIMER));
});

test("report UI exposes functional PDF, Excel, and CSV download actions", () => {
  assert.deepEqual(
    DEMO_EXPORT_ACTIONS.map(item => [item.format, item.action]),
    [
      ["pdf", "export-report-pdf"],
      ["xlsx", "export-report-xlsx"],
      ["csv", "export-report-csv"]
    ]
  );
  assert.ok(DEMO_EXPORT_ACTIONS.every(item => item.label.length > 0));
});

test("Report Designer preview applies identity and component visibility without changing statistics", () => {
  const model = createDemoUiModel(makeReadyScenario());
  const originalStats = structuredClone(model.report.question_statistics);
  const design = {
    ...createDefaultSurveiAppDesign(),
    id: "custom-preview",
    name: "Template Institusi",
    custom: true,
    identity: {
      ...createDefaultSurveiAppDesign().identity,
      institutionName: "Institusi Preview",
      authorName: "Analis Preview"
    },
    design: {
      ...createDefaultSurveiAppDesign().design,
      primaryColor: "#123456",
      accentColor: "#654321"
    },
    components: { ...createDefaultSurveiAppDesign().components, appendices: false }
  };
  const designed = applyDemoReportDesign(model.report, design);
  assert.equal(designed.designer.identity.institutionName, "Institusi Preview");
  assert.equal(designed.designer.design.primaryColor, "#123456");
  assert.deepEqual(designed.question_statistics, originalStats);
  assert.deepEqual(designed.source_response_ids, model.report.source_response_ids);
});

test("UI model uses the scenario adapter's responses and calculated analysis/report", () => {
  const scenario = makeReadyScenario();
  const model = createDemoUiModel(scenario);
  assert.equal(model.analysis, scenario.analysis_output);
  assert.equal(model.report, scenario.report_output);
  assert.equal(model.analysis.response_count, scenario.synthetic_responses.length);
  assert.equal(
    model.analysis.questions[0].valid_response_count,
    scenario.synthetic_responses.length
  );
  assert.equal(model.report.response_count, model.analysis.response_count);
  assert.equal(model.analysis.data_source, "synthetic_demo");
});

test("UI report template can change without altering the analysis or response set", () => {
  const scenario = makeReadyScenario();
  const model = createDemoUiModel(scenario, {
    templateType: "professional",
    narrativeEdits: { recommendations: "Tambahkan catatan kontekstual." }
  });
  assert.equal(model.report.template.id, "professional");
  assert.equal(
    model.report.sections.find(section => section.id === "recommendations").narrative,
    "Tambahkan catatan kontekstual."
  );
  assert.equal(model.analysis.response_count, scenario.synthetic_responses.length);
  assert.equal(model.report.response_count, model.analysis.response_count);
  assert.deepEqual(model.report.source_response_ids, model.analysis.computed_from_response_ids);
});

test("UI model and report export reject real-response shaped data", () => {
  const scenario = makeReadyScenario();
  scenario.data_source = "real";
  assert.throws(() => createDemoUiModel(scenario), /hanya dapat menampilkan/);
  const model = createDemoUiModel(makeReadyScenario());
  assert.throws(() => demoReportExportPayload({ ...model.report, data_source: "real" }), /hanya menerima laporan demo/);
  assert.throws(() => demoReportExportPayload({
    ...model.report,
    sections: model.report.sections.map((section, index) =>
      index === 0 ? { ...section, disclaimer: "" } : section
    )
  }), /hanya menerima laporan demo/);
});
