import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import {
  createDemoScenario,
  DEMO_BADGE_LABEL,
  DEMO_DATASET_ID,
  DEMO_DATASET_STATUS,
  DEMO_DATASET_URL,
  DEMO_DISCLAIMER,
  demoPresentationMetadata,
  getRelevantProfiles,
  loadDemoDataset,
  validateDemoDataset
} from "./demo-dataset.js";

const dataset = JSON.parse(await readFile(DEMO_DATASET_URL, "utf8"));

test("demo dataset has the required status, 100 profiles, and unique demo-only IDs", () => {
  assert.equal(validateDemoDataset(dataset), true);
  assert.equal(dataset.dataset_id, DEMO_DATASET_ID);
  assert.equal(dataset.data_status, DEMO_DATASET_STATUS);
  assert.equal(dataset.count, 100);
  assert.equal(new Set(dataset.records.map(profile => profile.respondent_id)).size, 100);
  assert.equal(dataset.records[0].respondent_id, "SIM-001");
  assert.equal(dataset.records[99].respondent_id, "SIM-100");
  assert.ok(dataset.records.every(profile =>
    !Object.keys(profile).some(key => /address|alamat|phone|telepon|email/i.test(key))
  ));
});

test("dataset validation rejects real-response status and duplicate respondent IDs", () => {
  assert.throws(() => validateDemoDataset({ ...dataset, data_status: "REAL" }), /SYNTHETIC_DEMO_ONLY/);
  const duplicate = structuredClone(dataset);
  duplicate.records[1].respondent_id = duplicate.records[0].respondent_id;
  assert.throws(() => validateDemoDataset(duplicate), /harus unik dan berurutan/);
});

test("demo outputs carry the mandated badge and full disclaimer", () => {
  const presentation = demoPresentationMetadata();
  assert.equal(presentation.badge, DEMO_BADGE_LABEL);
  assert.equal(presentation.disclaimer, DEMO_DISCLAIMER);
  assert.equal(
    DEMO_DISCLAIMER,
    "DATA SIMULASI SURVEI. Seluruh nama, profil, jawaban, dan hasil survei pada contoh ini merupakan data sintetis untuk demonstrasi dan edukasi. Data tidak berasal dari responden nyata dan tidak menggambarkan hasil survei lapangan yang sebenarnya."
  );
});

test("scenario filters use relevance tags and pin the selected Master snapshot version", () => {
  const relevant = getRelevantProfiles(dataset, "akademik");
  assert.ok(relevant.length > 0);
  assert.ok(relevant.every(profile => profile.tag_relevansi.split(";").includes("akademik")));

  const snapshot = { schemaVersion: 2, questions: [{ questionId: "q-1" }] };
  const scenario = createDemoScenario({
    dataset,
    scenarioId: "demo-akademik-v1",
    scenarioKey: "akademik",
    masterTemplateId: "master-uuid",
    masterSnapshotVersionId: "master-version-uuid",
    masterVersionNumber: 3,
    masterSnapshot: snapshot
  });

  assert.equal(scenario.dataset_id, dataset.dataset_id);
  assert.equal(scenario.master_snapshot.version_id, "master-version-uuid");
  assert.equal(scenario.master_snapshot.version_number, 3);
  assert.equal(scenario.master_snapshot.snapshot, snapshot);
  assert.deepEqual(scenario.selected_respondent_ids, relevant.map(profile => profile.respondent_id));
  assert.equal(scenario.data_source, "synthetic_demo");
  assert.deepEqual(scenario.synthetic_responses, []);
  assert.equal(scenario.analysis_output, null);
  assert.equal(scenario.report_output, null);
  assert.equal(scenario.presentation.disclaimer, DEMO_DISCLAIMER);
});

test("loader validates fetched data and reports HTTP failures explicitly", async () => {
  let requestedUrl;
  const loaded = await loadDemoDataset(async url => {
    requestedUrl = url;
    return { ok: true, async json() { return dataset; } };
  });
  assert.equal(requestedUrl.href, DEMO_DATASET_URL.href);
  assert.equal(loaded.dataset_id, DEMO_DATASET_ID);

  await assert.rejects(
    loadDemoDataset(async () => ({ ok: false, status: 404 })),
    /HTTP 404/
  );
});
