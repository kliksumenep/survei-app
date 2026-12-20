import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import {
  AI_INTERPRETATION_TODO,
  analyzeDemoResponses,
  buildDemoReport,
  crossTabDemoResponses,
  DEMO_SCENARIO_CATALOG,
  prepareDemoScenario
} from "./demo-scenarios.js";
import { DEMO_DATASET_URL, DEMO_DISCLAIMER } from "./demo-dataset.js";

const dataset = JSON.parse(await readFile(DEMO_DATASET_URL, "utf8"));

function masterFor(definition) {
  return {
    id: definition.masterId,
    code: definition.masterCode,
    category: definition.masterCategory,
    status: definition.observedMasterStatus
  };
}

function versionFor(definition, config = snapshotFor(definition)) {
  return {
    id: definition.snapshotVersionId,
    template_id: definition.masterId,
    version_number: definition.snapshotVersionNumber,
    config
  };
}

function snapshotFor(definition) {
  return {
    schemaVersion: 2,
    survey: { category: definition.masterCategory },
    questions: [
      {
        questionId: "q-yesno",
        type: "yesno",
        title: "Apakah Anda mengikuti kegiatan yang relevan?",
        required: true,
        typeSettings: { yesno: { options: ["Ya", "Tidak"] } }
      },
      {
        questionId: "q-select",
        type: "select",
        title: "Pilih kategori yang sesuai",
        required: true,
        typeSettings: { select: { options: ["Kategori A", "Kategori B", "Kategori C"] } }
      },
      {
        questionId: "q-checkbox",
        type: "checkbox",
        title: "Pilih aspek yang sesuai",
        required: false,
        typeSettings: { checkbox: { options: ["Aspek A", "Aspek B", "Aspek C"] } }
      },
      {
        questionId: "q-scale",
        type: "scale",
        title: "Seberapa baik pengalaman Anda?",
        required: true,
        typeSettings: { scale: { options: ["1 · Rendah", "2 · Sedang", "3 · Tinggi"], min: 1, max: 3 } }
      },
      {
        questionId: "q-stars",
        type: "stars",
        title: "Penilaian keseluruhan",
        required: true,
        typeSettings: { stars: { count: 5 } }
      },
      {
        questionId: "q-toggle",
        type: "toggle",
        title: "Apakah Anda bersedia?",
        required: true,
        typeSettings: { toggle: { label: "Ya, bersedia" } }
      },
      {
        questionId: "q-matrix",
        type: "matrix",
        title: "Nilai setiap aspek",
        required: true,
        typeSettings: { matrix: { rows: ["Baris A", "Baris B"], cols: ["Rendah", "Tinggi"] } }
      },
      {
        questionId: "q-ranking",
        type: "ranking",
        title: "Urutkan prioritas",
        required: true,
        typeSettings: { ranking: { options: ["Pilihan A", "Pilihan B", "Pilihan C"] } }
      },
      {
        questionId: "q-input",
        type: "input",
        title: "Apa saran Anda?",
        required: false,
        typeSettings: { input: { inputType: "text", placeholder: "Saran", min: "", max: "" } }
      },
      {
        questionId: "q-date",
        type: "datetimeupload",
        title: "Tanggal kegiatan",
        required: false,
        typeSettings: {
          datetimeupload: {
            includeDate: true,
            includeTime: false,
            allowUpload: false,
            dateMin: "",
            dateMax: ""
          }
        }
      },
      {
        questionId: "q-textarea",
        type: "textarea",
        title: "Dukungan apa yang dibutuhkan?",
        required: false,
        typeSettings: { textarea: { placeholder: "Tulis jawaban" } }
      }
    ]
  };
}

function prepare(key) {
  const definition = DEMO_SCENARIO_CATALOG[key];
  return prepareDemoScenario({
    dataset,
    scenarioKey: key,
    master: masterFor(definition),
    version: versionFor(definition)
  });
}

test("five initial scenarios have unique IDs and pinned existing Master snapshot references", () => {
  const entries = Object.values(DEMO_SCENARIO_CATALOG);
  assert.equal(entries.length, 5);
  assert.equal(new Set(entries.map(entry => entry.scenarioId)).size, 5);
  assert.ok(entries.every(entry =>
    entry.masterId && entry.snapshotVersionId && entry.snapshotVersionNumber === 1
  ));
});

test("each scenario is marked synthetic, carries its disclaimer, and filters relevant profiles", () => {
  for (const [key, definition] of Object.entries(DEMO_SCENARIO_CATALOG)) {
    const scenario = prepare(key);
    assert.equal(scenario.readiness, "ready", scenario.readiness_reason);
    assert.equal(scenario.scenario_id, definition.scenarioId);
    assert.equal(scenario.data_status, "SYNTHETIC_DEMO_ONLY");
    assert.equal(scenario.presentation.disclaimer, DEMO_DISCLAIMER);
    assert.ok(scenario.selected_respondent_ids.length > 0);
    assert.ok(scenario.synthetic_responses.every(response =>
      response.data_source === "synthetic_demo" &&
      response.data_status === "SYNTHETIC_DEMO_ONLY" &&
      scenario.selected_respondent_ids.includes(response.respondent_id)
    ));
    if (key === "akademik") {
      assert.ok(scenario.synthetic_responses.every(response =>
        response.respondent_profile.pekerjaan === "Pelajar/Mahasiswa"
      ));
    }
    if (key === "umkm") {
      assert.equal(scenario.master_reference.observed_status, "draft");
      assert.ok(scenario.synthetic_responses.every(response =>
        response.respondent_profile.status_pemilik_usaha === "Ya"
      ));
    }
  }
});

test("synthetic answers match each Master question type, options, and version reference", () => {
  for (const key of Object.keys(DEMO_SCENARIO_CATALOG)) {
    const scenario = prepare(key);
    const definition = DEMO_SCENARIO_CATALOG[key];
    assert.equal(scenario.master_snapshot.version_id, definition.snapshotVersionId);
    assert.equal(scenario.master_snapshot.version_number, definition.snapshotVersionNumber);
    assert.equal(scenario.synthetic_responses.length, scenario.selected_respondent_ids.length);

    for (const response of scenario.synthetic_responses) {
      assert.equal(response.master_snapshot_version_id, definition.snapshotVersionId);
      assert.equal(response.master_template_id, definition.masterId);
      assert.equal(response.dataset_id, dataset.dataset_id);
      for (const question of scenario.master_snapshot.snapshot.questions) {
        const answer = response.answers[question.questionId];
        const settings = question.typeSettings[question.type];
        if (["yesno", "radio", "scale", "choice_ae", "select"].includes(question.type)) {
          assert.ok(settings.options.includes(answer), question.questionId);
        } else if (question.type === "checkbox") {
          assert.ok(Array.isArray(answer));
          assert.ok(answer.every(value => settings.options.includes(value)));
        } else if (question.type === "stars") {
          assert.ok(Number(answer) >= 1 && Number(answer) <= settings.count);
        } else if (question.type === "toggle") {
          assert.equal(typeof answer, "boolean");
        } else if (question.type === "matrix") {
          for (const row of settings.rows) assert.ok(settings.cols.includes(answer[row]));
        } else if (question.type === "ranking") {
          assert.deepEqual([...answer].sort(), settings.options.map((_, index) => String(index + 1)));
        } else if (question.type === "datetimeupload") {
          assert.equal(typeof answer.date, "string");
          assert.equal(answer.file, "");
        } else {
          assert.equal(typeof answer, "string");
        }
      }
    }
  }
});

test("missing or mismatched Master snapshots leave scenarios not ready with no generated answers", () => {
  const definition = DEMO_SCENARIO_CATALOG.umkm;
  const base = { dataset, scenarioKey: "umkm", master: masterFor(definition) };
  const missingMaster = prepareDemoScenario({ dataset, scenarioKey: "umkm" });
  const missingSnapshot = prepareDemoScenario(base);
  const mismatchedSnapshot = prepareDemoScenario({
    ...base,
    version: { ...versionFor(definition), id: "another-version" }
  });
  const invalidConfig = prepareDemoScenario({
    ...base,
    version: versionFor(definition, { schemaVersion: 2, survey: { category: "business" }, questions: [] })
  });

  for (const scenario of [missingMaster, missingSnapshot, mismatchedSnapshot, invalidConfig]) {
    assert.equal(scenario.readiness, "not_ready");
    assert.ok(scenario.readiness_reason);
    assert.deepEqual(scenario.synthetic_responses, []);
    assert.equal(scenario.analysis_output, null);
    assert.equal(scenario.report_output, null);
  }
});

test("descriptive statistics, distributions, cross-tabs, and report are computed from demo responses", () => {
  const scenario = prepare("akademik");
  const analysis = analyzeDemoResponses(scenario);
  const scaleQuestion = scenario.master_snapshot.snapshot.questions.find(question =>
    question.questionId === "q-scale"
  );
  const scaleValues = scenario.synthetic_responses
    .map(response => Number(response.answers[scaleQuestion.questionId].match(/^\d+/)[0]));
  const scaleResult = analysis.questions.find(result => result.question_id === "q-scale");
  const expectedMean = Number((scaleValues.reduce((sum, value) => sum + value, 0) / scaleValues.length).toFixed(2));
  assert.equal(scaleResult.descriptive_statistics.mean, expectedMean);
  assert.equal(scaleResult.valid_response_count, scenario.synthetic_responses.length);
  assert.equal(
    scaleResult.distribution.reduce((sum, item) => sum + item.count, 0),
    scenario.synthetic_responses.length
  );
  assert.equal(analysis.response_count, scenario.synthetic_responses.length);
  assert.equal(analysis.ai_interpretation, null);
  assert.equal(analysis.ai_interpretation_todo, AI_INTERPRETATION_TODO);
  const lowestObserved = [...scaleResult.distribution]
    .sort((left, right) => Number(left.value.match(/^\d+/)[0]) - Number(right.value.match(/^\d+/)[0]))[0];
  assert.equal(analysis.recommendations[0].basis_value, lowestObserved.value);

  const changedResponses = scenario.synthetic_responses.map(response => ({
    ...response,
    answers: { ...response.answers, "q-scale": "1 · Rendah" }
  }));
  const recomputed = analyzeDemoResponses(scenario, changedResponses);
  assert.equal(
    recomputed.questions.find(result => result.question_id === "q-scale").descriptive_statistics.mean,
    1
  );
  const noSelections = scenario.synthetic_responses.map(response => ({
    ...response,
    answers: { ...response.answers, "q-checkbox": [] }
  }));
  const checkboxAnalysis = analyzeDemoResponses(scenario, noSelections);
  assert.ok(!checkboxAnalysis.findings.some(item => item.question_id === "q-checkbox"));

  const table = crossTabDemoResponses(scenario, scenario.synthetic_responses, {
    profileField: "kelompok_usia",
    questionId: "q-select"
  });
  if (table) assert.equal(table.denominator, scenario.synthetic_responses.length);

  const report = buildDemoReport(scenario, analysis);
  assert.equal(report.data_status, "SYNTHETIC_DEMO_ONLY");
  assert.equal(report.master_template_id, scenario.master_reference.id);
  assert.equal(report.presentation.disclaimer, DEMO_DISCLAIMER);
  assert.deepEqual(report.findings, analysis.findings);
  assert.deepEqual(report.question_statistics, analysis.questions);
});

test("checkbox findings select the highest count and ignore zero or invalid selections", () => {
  const scenario = prepare("akademik");
  const checkboxQuestion = scenario.master_snapshot.snapshot.questions.find(question =>
    question.type === "checkbox"
  );
  const options = checkboxQuestion.typeSettings.checkbox.options;
  const platform = options[0];
  const forum = options[1];
  const peer = options[2];
  const reading = options[3];

  const tiedResponses = scenario.synthetic_responses.map((response, index) => ({
    ...response,
    answers: {
      ...response.answers,
      [checkboxQuestion.questionId]: index < 7
        ? [platform]
        : index < 9
          ? [forum]
          : [peer]
    }
  }));
  const tiedAnalysis = analyzeDemoResponses(scenario, tiedResponses);
  const tiedFinding = tiedAnalysis.findings.find(item => item.question_id === checkboxQuestion.questionId);
  assert.equal(tiedFinding.text.includes(`"${platform}" paling sering dipilih (7 dari 11 jawaban`), true);
  const tiedDistribution = tiedAnalysis.questions.find(item => item.question_id === checkboxQuestion.questionId).distribution;
  assert.equal(tiedDistribution.every(item => Number.isInteger(item.count) && item.count >= 0), true);

  const equalResponses = scenario.synthetic_responses.map((response, index) => ({
    ...response,
    answers: {
      ...response.answers,
      [checkboxQuestion.questionId]: [options[index % 3]]
    }
  }));
  const equalAnalysis = analyzeDemoResponses(scenario, equalResponses);
  const equalFinding = equalAnalysis.findings.find(item => item.question_id === checkboxQuestion.questionId);
  assert.equal(equalFinding.text.includes(`"${options[0]}" paling sering dipilih (4 dari 11 jawaban`), true);

  const zeroResponses = scenario.synthetic_responses.map(response => ({
    ...response,
    answers: { ...response.answers, [checkboxQuestion.questionId]: [] }
  }));
  const zeroAnalysis = analyzeDemoResponses(scenario, zeroResponses);
  assert.equal(
    zeroAnalysis.findings.some(item => item.question_id === checkboxQuestion.questionId),
    false
  );

  const invalidResponses = scenario.synthetic_responses.map(response => ({
    ...response,
    answers: { ...response.answers, [checkboxQuestion.questionId]: ["Opsi tidak ada"] }
  }));
  const invalidAnalysis = analyzeDemoResponses(scenario, invalidResponses);
  const invalidResult = invalidAnalysis.questions.find(item => item.question_id === checkboxQuestion.questionId);
  assert.equal(invalidResult.valid_response_count, 0);
  assert.equal(invalidResult.distribution.every(item => item.count === 0), true);
  assert.equal(
    invalidAnalysis.findings.some(item => item.question_id === checkboxQuestion.questionId),
    false
  );
});

test("analysis rejects real or cross-scenario responses and unsuitable cross-tab variables", () => {
  const scenario = prepare("bisnis");
  const realResponse = {
    ...scenario.synthetic_responses[0],
    data_source: "real"
  };
  assert.throws(() => analyzeDemoResponses(scenario, [realResponse]), /bukan bagian dari skenario demo/);
  assert.throws(() => crossTabDemoResponses(scenario, scenario.synthetic_responses, {
    profileField: "nama_sintetis",
    questionId: "q-select"
  }), /tidak dapat dipakai/);
  assert.throws(() => crossTabDemoResponses(scenario, scenario.synthetic_responses, {
    profileField: "kelompok_usia",
    questionId: "q-checkbox"
  }), /tidak cocok/);
});
