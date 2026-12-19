import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildResponsesCsv,
  matchesResponseFilters,
  responseDetailRows,
  responseViewState
} from "./response-tools.js";

const response = {
  id: "55555555-5555-4555-8555-555555555555",
  survey_id: "33333333-3333-4333-8333-333333333333",
  survey_version_id: "44444444-4444-4444-8444-444444444444",
  submitted_at: "2026-12-15T10:00:00.000Z",
  version_number: 2,
  snapshot: {
    questions: [
      { questionId: "q-multi", title: "Layanan yang dipilih" },
      { questionId: "q-text", title: "Catatan" },
      { questionId: "q-dash", title: "Tanda baca" }
    ]
  },
  answers: {
    "q-multi": ["Servis berkala", "Ganti oli"],
    "q-text": "=HYPERLINK(\"https://example.test\")",
    "q-dash": "—",
    __surveiApp: { whatsappFollowUp: { consented: true, phone: "+628123456789" } }
  }
};

test("response view state distinguishes loading, error, empty, and ready", () => {
  assert.equal(responseViewState({ loading: true, items: [response] }), "loading");
  assert.equal(responseViewState({ error: "Gagal memuat" }), "error");
  assert.equal(responseViewState({ items: [] }), "empty");
  assert.equal(responseViewState({ items: [response] }), "ready");
});

test("response detail uses the matching version's question labels and hides internal metadata", () => {
  assert.deepEqual(responseDetailRows(response), [
    { label: "1. Layanan yang dipilih", value: "Servis berkala; Ganti oli" },
    { label: "2. Catatan", value: '=HYPERLINK("https://example.test")' },
    { label: "3. Tanda baca", value: "—" }
  ]);
});

test("response filters match response ID and local submission date bounds", () => {
  assert.equal(matchesResponseFilters(response, {
    responseId: response.id,
    fromDate: "2026-12-15",
    toDate: "2026-12-15"
  }), true);
  assert.equal(matchesResponseFilters(response, { responseId: "different-id" }), false);
  assert.equal(matchesResponseFilters(response, { fromDate: "2026-12-16" }), false);
  assert.equal(matchesResponseFilters(response, { toDate: "2026-12-14" }), false);
});

test("CSV includes identifiers, versioned labels, readable multi-select values, and safe quoting", () => {
  const secondVersion = {
    ...response,
    id: "66666666-6666-4666-8666-666666666666",
    survey_version_id: "77777777-7777-4777-8777-777777777777",
    version_number: 3,
    snapshot: { questions: [{ questionId: "q-multi", title: "Layanan pilihan" }] },
    answers: { "q-multi": ["Ban", "Aki"] }
  };
  const csv = buildResponsesCsv([response, secondVersion]);
  assert.ok(csv.startsWith("\uFEFF"));
  assert.match(csv, /"ID Respons","Waktu Pengiriman","Versi Survei"/);
  assert.match(csv, /"Versi 2 · 1\. Layanan yang dipilih"/);
  assert.match(csv, /"Versi 3 · 1\. Layanan pilihan"/);
  assert.match(csv, /"Servis berkala; Ganti oli"/);
  assert.match(csv, /"—"/);
  assert.match(csv, /"'=HYPERLINK\(""https:\/\/example\.test""\)"/);
  assert.doesNotMatch(csv, /628123456789/);
});
