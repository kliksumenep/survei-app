import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { DEMO_DATASET_URL } from "./demo-dataset.js";
import {
  analyzeDemoResponses,
  DEMO_SCENARIO_CATALOG,
  prepareDemoScenario
} from "./demo-scenarios.js";
import { createDemoReportDocument } from "./demo-report-engine.js";
import {
  createDemoAcademicReportViewModel
} from "./demo-report-view-model.js";

const dataset = JSON.parse(await readFile(DEMO_DATASET_URL, "utf8"));

function makeFixture() {
  const questions = [
    {
      questionId: "q-radio",
      title: "Pilihan radio",
      type: "radio",
      required: true,
      typeSettings: { radio: { options: ["A", "B"] } }
    },
    {
      questionId: "q-select",
      title: "Pilihan select",
      type: "select",
      required: false,
      typeSettings: { select: { options: ["Pertama", "Kedua"] } }
    },
    {
      questionId: "q-checkbox",
      title: "Pilihan ganda",
      type: "checkbox",
      required: false,
      typeSettings: { checkbox: { options: ["Z", "Y", "X"] } }
    },
    {
      questionId: "q-scale",
      title: "Skala",
      type: "scale",
      required: true,
      typeSettings: { scale: { options: ["1 · Rendah", "2 · Tinggi"] } }
    },
    {
      questionId: "q-stars",
      title: "Bintang",
      type: "stars",
      required: false,
      typeSettings: { stars: { count: 3 } }
    },
    {
      questionId: "q-matrix",
      title: "Matriks",
      type: "matrix",
      required: true,
      typeSettings: {
        matrix: {
          rows: ["Pernyataan A", "Pernyataan B"],
          cols: ["Rendah", "Tinggi"]
        }
      }
    },
    {
      questionId: "q-empty",
      title: "Belum dijawab",
      type: "radio",
      required: false,
      typeSettings: { radio: { options: ["Ya", "Tidak"] } }
    },
    {
      questionId: "q-open",
      title: "Masukan",
      type: "textarea",
      required: false,
      typeSettings: { textarea: { placeholder: "" } }
    }
  ];

  const analysisQuestions = [
    {
      question_id: "q-radio",
      title: "Pilihan radio",
      type: "radio",
      valid_response_count: 2,
      distribution: [
        { value: "B", count: 2, percentage: 100 }
      ]
    },
    {
      question_id: "q-select",
      title: "Pilihan select",
      type: "select",
      valid_response_count: 1,
      distribution: [
        { value: "Kedua", count: 1, percentage: 100 }
      ]
    },
    {
      question_id: "q-checkbox",
      title: "Pilihan ganda",
      type: "checkbox",
      valid_response_count: 2,
      distribution: [
        { value: "Y", count: 2, percentage: 100 },
        { value: "X", count: 2, percentage: 100 },
        { value: "Z", count: 1, percentage: 50 }
      ]
    },
    {
      question_id: "q-scale",
      title: "Skala",
      type: "scale",
      valid_response_count: 2,
      distribution: [
        { value: "2 · Tinggi", count: 2, percentage: 100 },
        { value: "1 · Rendah", count: 0, percentage: 0 }
      ],
      descriptive_statistics: { count: 2, mean: 2 }
    },
    {
      question_id: "q-stars",
      title: "Bintang",
      type: "stars",
      valid_response_count: 1,
      distribution: [
        { value: "3", count: 1, percentage: 100 }
      ]
    },
    {
      question_id: "q-matrix",
      title: "Matriks",
      type: "matrix",
      rows: [
        {
          label: "Pernyataan B",
          valid_response_count: 1,
          distribution: [{ value: "Tinggi", count: 1, percentage: 100 }]
        },
        {
          label: "Pernyataan A",
          valid_response_count: 2,
          distribution: [{ value: "Rendah", count: 2, percentage: 100 }]
        }
      ]
    },
    {
      question_id: "q-empty",
      title: "Belum dijawab",
      type: "radio",
      valid_response_count: 0,
      distribution: []
    },
    {
      question_id: "q-open",
      title: "Masukan",
      type: "textarea",
      valid_response_count: 0,
      distribution: []
    }
  ];

  const findings = Array.from({ length: 6 }, (_, index) => ({
    question_id: index === 5 ? "missing-question" : "q-radio",
    text: `Temuan sumber ${index + 1}.`
  }));
  const recommendations = [
    {
      question_id: "q-scale",
      basis_value: "1 · Rendah",
      basis_count: 1,
      text: "Rekomendasi sumber."
    },
    {
      question_id: "missing-question",
      basis_value: "Nilai",
      basis_count: 1,
      text: "Rekomendasi tanpa referensi."
    }
  ];
  const snapshot = {
    template_id: "master-academic-1",
    version_id: "snapshot-academic-1",
    version_number: 1,
    snapshot: {
      schemaVersion: 2,
      survey: { category: "academic" },
      questions
    }
  };
  const analysis = {
    scenario_id: "scenario-1",
    dataset_id: "dataset-1",
    master_template_id: "master-academic-1",
    master_snapshot_version_id: "snapshot-academic-1",
    computed_from_response_ids: ["response-1", "response-2"],
    data_source: "synthetic_demo",
    data_status: "SYNTHETIC_DEMO_ONLY",
    response_count: 2,
    questions: analysisQuestions,
    profile_distributions: [],
    findings,
    recommendations
  };
  const report = {
    report_type: "academic_survey_report",
    template: {
      id: "academic",
      category: "academic"
    },
    scenario_id: "scenario-1",
    dataset_id: "dataset-1",
    master_template_id: "master-academic-1",
    master_snapshot_version_id: "snapshot-academic-1",
    source_response_ids: ["response-2", "response-1"],
    data_source: "synthetic_demo",
    data_status: "SYNTHETIC_DEMO_ONLY",
    title: "Laporan Demo",
    response_count: 2,
    metadata: {
      report_date: "2026-12-20",
      organization: null,
      author: "",
      survey_period: null
    },
    sections: [
      {
        id: "cover",
        content: {
          platform_identity: "Survei App",
          organization: null,
          author: "",
          report_date: "2026-12-20"
        }
      },
      {
        id: "methodology",
        content: {
          data_source: "synthetic_demo",
          data_status: "SYNTHETIC_DEMO_ONLY",
          respondent_count: 2,
          sample_method: "Teks metode sumber.",
          collection_method: "Cara pengumpulan sumber.",
          analysis_methods: ["Metode analisis sumber."],
          collection_period: null,
          population: null
        }
      },
      {
        id: "respondent_profile",
        content: { respondent_count: 2, distributions: [] }
      }
    ],
    question_statistics: structuredClone(analysisQuestions),
    findings: structuredClone(findings),
    recommendations: structuredClone(recommendations)
  };

  return { report, analysis, snapshot };
}

function createViewModel(fixture = makeFixture()) {
  return createDemoAcademicReportViewModel(fixture);
}

test("adapter returns an independent view-model without mutating its sources", () => {
  const fixture = makeFixture();
  const before = structuredClone(fixture);
  const viewModel = createViewModel(fixture);

  assert.equal(viewModel.status, "ready");
  assert.deepEqual(fixture, before);
  assert.equal(Object.hasOwn(viewModel, "source_response_ids"), false);
  viewModel.results[0].distribution[0].label = "Changed by consumer";
  assert.deepEqual(fixture, before);
});

test("adapter rejects raw response arrays and separate arguments", () => {
  const fixture = makeFixture();
  assert.throws(() => createDemoAcademicReportViewModel({
    ...fixture,
    synthetic_responses: [{ answers: { "q-radio": "A" } }]
  }), /data respons mentah/);
  assert.throws(() => createDemoAcademicReportViewModel(fixture, []), /satu object/);
});

test("question KPI counts every question in the matching snapshot", () => {
  const viewModel = createViewModel();
  assert.equal(viewModel.kpis.respondent_count, 2);
  assert.equal(viewModel.kpis.question_count, 8);
  assert.equal(viewModel.results.length, 8);
  assert.equal(viewModel.results.find(question => question.question_id === "q-open")
    .valid_response_count, 0);
});

test("snapshot mismatch is explicit and suppresses the question-count KPI", () => {
  const fixture = makeFixture();
  fixture.snapshot.version_id = "another-snapshot";
  const viewModel = createViewModel(fixture);

  assert.equal(viewModel.status, "mismatch");
  assert.equal(viewModel.kpis.question_count, null);
  assert.ok(viewModel.mismatch_reasons.includes("snapshot_identity_mismatch"));
  assert.equal(viewModel.results.length, 0);
});

test("checkboxes sort by count descending and configuration order breaks ties", () => {
  const viewModel = createViewModel();
  const checkbox = viewModel.results.find(question => question.question_id === "q-checkbox");

  assert.deepEqual(checkbox.distribution.map(item => item.value), ["Y", "X", "Z"]);
  assert.deepEqual(checkbox.distribution.map(item => item.count), [2, 2, 1]);
  assert.equal(checkbox.distribution.reduce((sum, item) => sum + item.percentage, 0), 250);
  assert.equal(checkbox.valid_response_count, 2);
  assert.equal(checkbox.note,
    "Boleh memilih lebih dari satu. Persentase dihitung dari 2 responden valid; total persentase dapat melebihi 100%.");
});

test("radio, scale, and stars preserve configured order", () => {
  const viewModel = createViewModel();
  const getValues = id => viewModel.results
    .find(question => question.question_id === id)
    .distribution.map(item => item.value);

  assert.deepEqual(getValues("q-radio"), ["A", "B"]);
  assert.deepEqual(getValues("q-select"), ["Pertama", "Kedua"]);
  assert.deepEqual(getValues("q-scale"), ["1 · Rendah", "2 · Tinggi"]);
  assert.deepEqual(getValues("q-stars"), ["1", "2", "3"]);
});

test("zero denominator yields zero counts and unavailable percentages", () => {
  const viewModel = createViewModel();
  const empty = viewModel.results.find(question => question.question_id === "q-empty");

  assert.equal(empty.valid_response_count, 0);
  assert.deepEqual(empty.distribution.map(item => item.count), [0, 0]);
  assert.deepEqual(empty.distribution.map(item => item.percentage), ["—", "—"]);
  assert.deepEqual(empty.distribution.map(item => item.percentage_available), [false, false]);
});

test("matrix rows use their own denominator and snapshot order", () => {
  const fixture = makeFixture();
  fixture.analysis.questions.find(question =>
    question.question_id === "q-matrix"
  ).valid_response_count = 999;
  fixture.report.question_statistics = structuredClone(fixture.analysis.questions);
  const viewModel = createViewModel(fixture);
  const matrix = viewModel.results.find(question => question.question_id === "q-matrix");

  assert.equal(Object.hasOwn(matrix, "valid_response_count"), false);
  assert.deepEqual(matrix.rows.map(row => row.statement_label), [
    "Pernyataan A",
    "Pernyataan B"
  ]);
  assert.deepEqual(matrix.rows.map(row => row.valid_response_count), [2, 1]);
  assert.deepEqual(matrix.rows[0].categories.map(category => category.count), [2, 0]);
  assert.deepEqual(matrix.rows[1].categories.map(category => category.count), [0, 1]);
});

test("matrix rows with no valid responses show zero counts and no percentages", () => {
  const fixture = makeFixture();
  const matrixStats = fixture.analysis.questions.find(question =>
    question.question_id === "q-matrix"
  );
  const emptyRow = matrixStats.rows.find(row => row.label === "Pernyataan B");
  emptyRow.valid_response_count = 0;
  emptyRow.distribution = [];
  fixture.report.question_statistics = structuredClone(fixture.analysis.questions);
  const viewModel = createViewModel(fixture);
  const row = viewModel.results.find(question => question.question_id === "q-matrix")
    .rows.find(item => item.statement_label === "Pernyataan B");

  assert.equal(row.valid_response_count, 0);
  assert.deepEqual(row.categories.map(item => item.count), [0, 0]);
  assert.deepEqual(row.categories.map(item => item.percentage), ["—", "—"]);
});

test("only options confirmed by the snapshot are added with a zero count", () => {
  const viewModel = createViewModel();
  const radio = viewModel.results.find(question => question.question_id === "q-radio");

  assert.deepEqual(radio.distribution.map(item => item.value), ["A", "B"]);
  assert.deepEqual(radio.distribution.map(item => item.count), [0, 2]);
  assert.equal(radio.distribution[0].percentage, "—");
  assert.equal(radio.distribution[0].percentage_available, false);
});

test("more than five findings receive a dynamic indicator and remain complete", () => {
  const viewModel = createViewModel();

  assert.equal(viewModel.findings.total_count, 6);
  assert.equal(viewModel.findings.summary.length, 5);
  assert.equal(viewModel.findings.indicator,
    "Menampilkan 5 dari 6 temuan. Seluruh temuan tersedia pada bagian Hasil.");
  assert.equal(viewModel.findings.all.length, 6);
});

test("five or fewer findings need no summary indicator", () => {
  const fixture = makeFixture();
  fixture.analysis.findings = fixture.analysis.findings.slice(0, 5);
  fixture.report.findings = structuredClone(fixture.analysis.findings);
  const viewModel = createViewModel(fixture);

  assert.equal(viewModel.findings.total_count, 5);
  assert.equal(viewModel.findings.summary.length, 5);
  assert.equal(viewModel.findings.indicator, null);
});

test("findings and recommendation text is preserved exactly", () => {
  const fixture = makeFixture();
  const viewModel = createViewModel(fixture);

  assert.deepEqual(
    viewModel.findings.all.map(item => item.text),
    fixture.report.findings.map(item => item.text)
  );
  assert.equal(viewModel.recommendations[0].text, fixture.report.recommendations[0].text);
});

test("unmatched question IDs do not receive guessed titles", () => {
  const viewModel = createViewModel();
  const unmatched = viewModel.findings.all.find(item =>
    item.question_id === "missing-question"
  );

  assert.equal(Object.hasOwn(unmatched, "question_title"), false);
  assert.equal(unmatched.text, "Temuan sumber 6.");
  assert.equal(Object.hasOwn(viewModel.recommendations[1], "question_title"), false);
});

test("empty optional metadata is omitted and required methodology fields are marked", () => {
  const fixture = makeFixture();
  fixture.report.metadata = {
    report_date: "2026-12-20",
    organization: null,
    author: "",
    survey_period: null
  };
  fixture.report.sections.find(section => section.id === "methodology").content = {
    data_source: "",
    data_status: "SYNTHETIC_DEMO_ONLY",
    respondent_count: 2,
    collection_method: "",
    analysis_methods: [],
    sample_method: "",
    collection_period: null,
    population: null,
    master_template_id: "must-not-be-in-methodology",
    master_snapshot_version_id: "must-not-be-in-methodology"
  };
  const viewModel = createViewModel(fixture);

  assert.equal(Object.hasOwn(viewModel.cover, "organization"), false);
  assert.equal(Object.hasOwn(viewModel.cover, "author"), false);
  assert.equal(Object.hasOwn(viewModel.cover, "survey_period"), false);
  assert.equal(viewModel.methodology.data_source.value, "Belum diisi");
  assert.equal(viewModel.methodology.collection_method.value, "Belum diisi");
  assert.equal(viewModel.methodology.analysis_methods.value, "Belum diisi");
  assert.equal(Object.hasOwn(viewModel.methodology, "sample_method"), false);
  assert.equal(Object.hasOwn(viewModel.methodology, "collection_period"), false);
  assert.equal(Object.hasOwn(viewModel.methodology, "population"), false);
  assert.equal(Object.hasOwn(viewModel.methodology, "master_template_id"), false);
});

test("master and snapshot identifiers are exposed only in the appendix source section", () => {
  const viewModel = createViewModel();

  assert.deepEqual(viewModel.appendices.source_data, {
    master_template_id: "master-academic-1",
    master_snapshot_version_id: "snapshot-academic-1"
  });
  assert.equal(Object.hasOwn(viewModel.cover, "master_template_id"), false);
  assert.equal(Object.hasOwn(viewModel.methodology, "master_snapshot_version_id"), false);
});

test("unavailable master ID is omitted from appendix source data", () => {
  const fixture = makeFixture();
  fixture.report.master_template_id = undefined;
  fixture.analysis.master_template_id = undefined;
  fixture.snapshot.template_id = undefined;
  const viewModel = createViewModel(fixture);

  assert.equal(viewModel.status, "ready");
  assert.deepEqual(viewModel.appendices.source_data, {
    master_snapshot_version_id: "snapshot-academic-1"
  });
});

test("Production reports are rejected before creating a view-model", () => {
  const fixture = makeFixture();
  fixture.report.data_source = "real";
  fixture.report.data_status = "REAL_SURVEY";

  assert.throws(() => createViewModel(fixture), /hanya menerima report dan analysis Demo/);
});

test("real Demo Academic report and analysis match the adapter contract", () => {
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
      config: {
        schemaVersion: 2,
        survey: { category: definition.masterCategory },
        questions: [{
          questionId: "q-integration",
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
      }
    }
  });
  const analysis = analyzeDemoResponses(scenario);
  const report = createDemoReportDocument({
    scenario,
    analysis,
    generatedAt: "2026-12-19T04:00:00.000Z"
  });
  const viewModel = createDemoAcademicReportViewModel({
    report,
    analysis,
    snapshot: scenario.master_snapshot
  });

  assert.equal(viewModel.status, "ready");
  assert.equal(viewModel.kpis.respondent_count, analysis.response_count);
  assert.equal(viewModel.kpis.question_count, 1);
});

test("configuration/statistics mismatches are marked instead of guessed", () => {
  const fixture = makeFixture();
  fixture.snapshot.snapshot.questions[0].typeSettings.radio.options = ["Different"];
  const viewModel = createViewModel(fixture);

  assert.equal(viewModel.status, "mismatch");
  assert.ok(viewModel.mismatch_reasons.includes(
    "question_distribution_configuration_mismatch"
  ));
  assert.equal(viewModel.results.length, 0);
});

test("matrix row mapping mismatches suppress the result rather than guessing", () => {
  const fixture = makeFixture();
  const matrix = fixture.analysis.questions.find(question =>
    question.question_id === "q-matrix"
  );
  matrix.rows[0].label = "Unknown statement";
  fixture.report.question_statistics = structuredClone(fixture.analysis.questions);
  const viewModel = createViewModel(fixture);

  assert.equal(viewModel.status, "mismatch");
  assert.ok(viewModel.mismatch_reasons.includes(
    "question_distribution_configuration_mismatch"
  ));
  assert.equal(viewModel.results.length, 0);
});
