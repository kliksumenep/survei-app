import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  HttpError,
  assertSlug,
  handleJson,
  validateAnswers,
  validateSurveyConfig
} from "./http.ts";

const fixtureUrl = new URL("../../../shared/fixtures/config-v2-akademik.json", import.meta.url);
const fixture = JSON.parse(readFileSync(fileURLToPath(fixtureUrl), "utf8"));

test("validates public slugs and rejects malformed values", () => {
  assert.equal(assertSlug("survei-2026"), "survei-2026");
  assert.throws(() => assertSlug("AB"), error =>
    error instanceof HttpError && error.status === 400 && error.code === "invalid_slug"
  );
  assert.throws(() => assertSlug("survei--2026"), error =>
    error instanceof HttpError && error.code === "invalid_slug"
  );
});

test("validates schema-v2 surveys and submitted question IDs", () => {
  const config = structuredClone(fixture);
  config.questions = [config.questions[0]];
  assert.doesNotThrow(() => validateSurveyConfig(config));
  const answers = { "fx-akademik-age": "Ya" };
  assert.deepEqual(validateAnswers(config, answers), answers);

  assert.throws(() => validateAnswers(config, {
    "fx-akademik-age": "Mungkin",
    "not-in-snapshot": "jawaban"
  }), error => error instanceof HttpError &&
    error.status === 422 &&
    error.details.some(detail => detail.code === "invalid_option") &&
    error.details.some(detail => detail.code === "unknown_question")
  );
});

test("rejects oversized answer payloads before question validation", () => {
  const config = structuredClone(fixture);
  config.questions = [config.questions[0]];
  assert.throws(
    () => validateAnswers(config, { "fx-akademik-age": "x".repeat(65_537) }),
    error => error instanceof HttpError && error.status === 413 && error.code === "answers_too_large"
  );
  assert.throws(
    () => validateAnswers(config, { "fx-akademik-age": "é".repeat(33_000) }),
    error => error instanceof HttpError && error.status === 413 && error.code === "answers_too_large"
  );
});

test("returns explicit HTTP errors for wrong methods and oversized bodies", async () => {
  const handler = async () => ({ accepted: true });
  const wrongMethod = await handleJson(new Request("https://example.test/submit", { method: "GET" }), 128, handler);
  assert.equal(wrongMethod.status, 405);
  assert.equal((await wrongMethod.json()).error.code, "method_not_allowed");

  const oversized = await handleJson(new Request("https://example.test/submit", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ value: "x".repeat(128) })
  }), 64, handler);
  assert.equal(oversized.status, 413);
  assert.equal((await oversized.json()).error.code, "request_too_large");
});
