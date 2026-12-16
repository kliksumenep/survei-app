"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const SurveiRenderer = require("./survei-renderer.js");

const fixturesDir = path.join(__dirname, "fixtures");

function readFixture(name) {
  return JSON.parse(fs.readFileSync(path.join(fixturesDir, name), "utf8"));
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function dataNameToProperty(name) {
  return name.slice(5).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
}

class FakeElement {
  constructor(tagName, ownerDocument) {
    this.tagName = tagName.toLowerCase();
    this.ownerDocument = ownerDocument;
    this.children = [];
    this.parentNode = null;
    this.dataset = {};
    this.attributes = {};
    this.className = "";
    this.classList = {
      add: name => {
        if (!this.className.split(/\s+/).includes(name)) {
          this.className = (this.className + " " + name).trim();
        }
      }
    };
    this.listeners = Object.create(null);
    this.value = "";
    this.checked = false;
  }

  get lastChild() {
    return this.children[this.children.length - 1] || null;
  }

  appendChild(child) {
    child.parentNode = this;
    this.children.push(child);
    return child;
  }

  replaceChildren(...children) {
    this.children.forEach(child => { child.parentNode = null; });
    this.children = [];
    children.forEach(child => this.appendChild(child));
  }

  setAttribute(name, value) {
    this.attributes[name] = String(value);
  }

  addEventListener(type, listener) {
    (this.listeners[type] || (this.listeners[type] = [])).push(listener);
  }

  removeEventListener(type, listener) {
    this.listeners[type] = (this.listeners[type] || []).filter(item => item !== listener);
  }

  dispatch(type, target) {
    (this.listeners[type] || []).forEach(listener => listener({ type, target: target || this }));
  }

  contains(element) {
    return this === element || this.children.some(child => child.contains(element));
  }

  matches(selector) {
    const tagMatch = selector.match(/^[a-z]+/i);
    if (tagMatch && this.tagName !== tagMatch[0].toLowerCase()) return false;
    const classMatches = Array.from(selector.matchAll(/\.([a-z0-9_-]+)/gi));
    if (classMatches.some(match => !this.className.split(/\s+/).includes(match[1]))) return false;
    const attributeMatches = Array.from(selector.matchAll(/\[([\w-]+)(?:="([^"]*)")?\]/g));
    if (attributeMatches.some(match => {
      const name = match[1];
      let actual;
      if (name.indexOf("data-") === 0) actual = this.dataset[dataNameToProperty(name)];
      else if (name === "class") actual = this.className;
      else actual = this.attributes[name] !== undefined ? this.attributes[name] : this[name];
      return actual === undefined || (match[2] !== undefined && String(actual) !== match[2]);
    })) return false;
    return !selector.includes(":checked") || this.checked;
  }

  descendants() {
    return this.children.reduce((all, child) => all.concat(child, child.descendants()), []);
  }

  querySelectorAll(selector) {
    return this.descendants().filter(element => element.matches(selector));
  }

  querySelector(selector) {
    return this.querySelectorAll(selector)[0] || null;
  }

  closest(selector) {
    let node = this;
    while (node) {
      if (node.matches(selector)) return node;
      node = node.parentNode;
    }
    return null;
  }
}

function createRoot() {
  const document = { createElement: tagName => new FakeElement(tagName, document) };
  const root = new FakeElement("div", document);
  return root;
}

function mountFixture(name, options) {
  const root = createRoot();
  return { root, handle: SurveiRenderer.mount(root, readFixture(name), options) };
}

test("mounts all five existing fixtures", () => {
  [
    "config-v2-akademik.json",
    "config-v2-mitra-auto.json",
    "config-v2-organisasi.json",
    "legacy-akademik.json",
    "legacy-mitra-auto.json"
  ].forEach(name => {
    const { handle } = mountFixture(name, { legacySurveyId: "fixture-legacy" });
    assert.equal(handle.getScreen(), "intro", name);
    handle.destroy();
  });
});

test("accepts the Builder's empty slug without mutating its config", () => {
  const config = readFixture("config-v2-akademik.json");
  config.slug = "";
  const before = clone(config);
  const handle = SurveiRenderer.mount(createRoot(), config);
  assert.equal(config.slug, "");
  assert.deepEqual(config, before);
  handle.destroy();
});

test("runtime source is self-contained and retains config validation", () => {
  const sandbox = {};
  vm.runInNewContext(SurveiRenderer.getRuntimeSource(), sandbox);
  assert.equal(typeof sandbox.SurveiRenderer.mount, "function");
  assert.equal(sandbox.SurveiRenderer.validate(readFixture("config-v2-akademik.json")), true);
  assert.equal(typeof sandbox.SurveiRenderer.validateAnswers, "function");
});

test("validates response question IDs, required answers, and option values", () => {
  const config = readFixture("config-v2-akademik.json");
  const result = SurveiRenderer.validateAnswers(config, {
    "fx-akademik-age": "Ya",
    "fx-akademik-experience": "Tidak valid",
    "unknown-question": "jawaban"
  });

  assert.equal(result.valid, false);
  assert.ok(result.errors.some(error => error.questionId === "fx-akademik-experience" && error.code === "invalid_option"));
  assert.ok(result.errors.some(error => error.questionId === "unknown-question" && error.code === "unknown_question"));
  assert.ok(result.errors.some(error => error.questionId === "fx-akademik-agreement" && error.code === "required"));
});

test("accepts valid submitted answers without mutating snapshot or answers", () => {
  const config = readFixture("config-v2-akademik.json");
  config.questions = [config.questions[0]];
  const answers = { "fx-akademik-age": "Ya" };
  const configBefore = clone(config);
  const answersBefore = clone(answers);
  const result = SurveiRenderer.validateAnswers(config, answers);

  assert.equal(result.valid, true);
  assert.deepEqual(config, configBefore);
  assert.deepEqual(answers, answersBefore);
});

test("uses native date and time controls while keeping answer values and review readable", () => {
  const config = readFixture("config-v2-mitra-auto.json");
  const question = clone(config.questions.find(item => item.type === "datetimeupload"));
  question.required = false;
  question.typeSettings.datetimeupload.allowUpload = false;
  question.typeSettings.datetimeupload.dateMin = "2026-01-01";
  question.typeSettings.datetimeupload.dateMax = "2026-12-31";
  config.questions = [question];

  const root = createRoot();
  const handle = SurveiRenderer.mount(root, config);
  let app = root.children[1];
  const consent = app.querySelector('[data-action="consent"]');
  consent.checked = true;
  app.dispatch("change", consent);
  app.dispatch("click", app.querySelector('[data-action="begin"]'));
  app = root.children[1];

  const date = app.querySelector('input[name="date-0"]');
  const time = app.querySelector('input[name="time-0"]');
  assert.equal(date.type, "date");
  assert.equal(date.attributes.lang, "id");
  assert.equal(date.min, "2026-01-01");
  assert.equal(date.max, "2026-12-31");
  assert.equal(time.type, "time");
  date.value = "2026-12-15";
  time.value = "09:30";
  app.dispatch("input", date);
  app.dispatch("input", time);
  assert.deepEqual(handle.getAnswers()[question.questionId], {
    date: "2026-12-15",
    time: "09:30",
    file: ""
  });
  assert.equal(handle.validate().valid, true);

  app.dispatch("click", app.querySelector('[data-action="review"]'));
  app = root.children[1];
  const review = app.querySelector(".srr-review-item");
  const reviewText = review.children.find(child => child.tagName === "p").textContent;
  assert.match(reviewText, /Tanggal: 15\/12\/2026/);
  assert.match(reviewText, /Waktu: 09:30/);
  handle.destroy();
});

test("shared Master renderer highlights five stars and cumulative score three", () => {
  const config = readFixture("config-v2-mitra-auto.json");
  const question = clone(config.questions.find(item => item.type === "stars"));
  question.required = false;
  config.questions = [question];

  const root = createRoot();
  const handle = SurveiRenderer.mount(root, config);
  let app = root.children[1];
  const consent = app.querySelector('[data-action="consent"]');
  consent.checked = true;
  app.dispatch("change", consent);
  app.dispatch("click", app.querySelector('[data-action="begin"]'));
  app = root.children[1];

  const inputs = app.querySelectorAll('input[name="answer-0"]');
  const stars = app.querySelectorAll(".srr-choice");
  assert.equal(inputs.length, 5);
  inputs[4].checked = true;
  app.dispatch("input", inputs[4]);
  assert.deepEqual(stars.map(star => star.dataset.selected), ["true", "true", "true", "true", "true"]);

  inputs[4].checked = false;
  inputs[2].checked = true;
  app.dispatch("input", inputs[2]);
  assert.deepEqual(stars.map(star => star.dataset.selected), ["true", "true", "true", "false", "false"]);
  assert.equal(handle.getAnswers()[question.questionId], "3");
  handle.destroy();
});

test("validates ISO dates and local file selection", () => {
  const config = readFixture("config-v2-mitra-auto.json");
  const question = clone(config.questions.find(item => item.type === "datetimeupload"));
  question.required = false;
  question.typeSettings.datetimeupload.includeTime = false;
  question.typeSettings.datetimeupload.dateMin = "";
  question.typeSettings.datetimeupload.dateMax = "";
  config.questions = [question];

  const root = createRoot();
  const handle = SurveiRenderer.mount(root, config);
  let app = root.children[1];
  const consent = app.querySelector('[data-action="consent"]');
  consent.checked = true;
  app.dispatch("change", consent);
  app.dispatch("click", app.querySelector('[data-action="begin"]'));
  app = root.children[1];

  const date = app.querySelector('input[name="date-0"]');
  assert.equal(date.type, "date");
  date.value = "2026-02-31";
  app.dispatch("input", date);
  assert.equal(handle.validate().valid, false);
  assert.equal(handle.validate().errors[0].code, "invalid_date");

  const file = app.querySelector('input[name="file-0"]');
  assert.equal(app.querySelector(".srr-file-picker__button").textContent, "Pilih file");
  assert.equal(app.querySelector(".srr-file-name").textContent, "Belum ada file dipilih");
  file.files = [{ name: "bukti.pdf", type: "application/pdf", size: 1024 }];
  app.dispatch("change", file);
  assert.equal(handle.getAnswers()[question.questionId].file, "bukti.pdf");
  assert.equal(app.querySelector(".srr-file-name").textContent, "bukti.pdf");

  file.files = [{ name: "besar.pdf", type: "application/pdf", size: 8 * 1024 * 1024 + 1 }];
  app.dispatch("change", file);
  assert.match(app.querySelector(".srr-file-error").textContent, /maksimal 8 MB/);
  assert.equal(handle.getAnswers()[question.questionId].file, "bukti.pdf");
  handle.destroy();
});

test("online submit callback completes only after successful storage", async () => {
  const config = readFixture("config-v2-akademik.json");
  config.questions = [config.questions[0]];
  let submitted;
  const root = createRoot();
  const handle = SurveiRenderer.mount(root, config, {
    onSubmit: async answers => { submitted = answers; }
  });
  let app = root.children[1];
  const consent = app.querySelector('[data-action="consent"]');
  consent.checked = true;
  app.dispatch("change", consent);
  app.dispatch("click", app.querySelector('[data-action="begin"]'));
  app = root.children[1];
  const answer = app.querySelector('input[name="answer-0"]');
  answer.value = "Ya";
  answer.checked = true;
  app.dispatch("change", answer);
  app.dispatch("click", app.querySelector('[data-action="review"]'));
  app = root.children[1];
  app.dispatch("click", app.querySelector('[data-action="submit"]'));

  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(submitted, { "fx-akademik-age": "Ya" });
  assert.equal(handle.getScreen(), "thanks");
  assert.ok(root.children[1].querySelectorAll("p").some(node => /berhasil dikirim dan disimpan/.test(node.textContent)));
  handle.destroy();
});

test("allows absent typeSettings and rejects malformed provided groups", () => {
  const config = readFixture("config-v2-akademik.json");
  delete config.questions[1].typeSettings;
  assert.doesNotThrow(() => SurveiRenderer.mount(createRoot(), config));

  const malformed = clone(config);
  malformed.questions[1].typeSettings = { radio: [] };
  assert.throws(
    () => SurveiRenderer.mount(createRoot(), malformed),
    /typeSettings\.radio.*fx-akademik-experience.*objek/
  );
});

test("rejects incomplete or mistyped schema v2 sections", () => {
  const cases = [
    config => { delete config.survey.title; },
    config => { config.survey.description = []; },
    config => { delete config.organizer.responsible; },
    config => { config.organizer.contacts.email = null; },
    config => { config.assets.bannerImage = false; },
    config => { delete config.openGraph.image; },
    config => { config.publication.latestPublishedAt = 12; }
  ];
  cases.forEach(change => {
    const config = readFixture("config-v2-akademik.json");
    change(config);
    assert.throws(() => SurveiRenderer.mount(createRoot(), config));
  });
});

test("rejects empty and whitespace-only options with question identity", () => {
  ["", " \t "].forEach(option => {
    const config = readFixture("config-v2-akademik.json");
    config.questions[1].typeSettings.radio.options[0] = option;
    assert.throws(
      () => SurveiRenderer.mount(createRoot(), config),
      /fx-akademik-experience.*opsi/
    );
  });
  const noOptions = readFixture("config-v2-akademik.json");
  noOptions.questions[1].typeSettings.radio.options = [];
  assert.throws(
    () => SurveiRenderer.mount(createRoot(), noOptions),
    /fx-akademik-experience.*setidaknya satu opsi/
  );
});

test("valid remount replaces the previous instance", () => {
  const { root, handle: previous } = mountFixture("config-v2-akademik.json");
  const next = SurveiRenderer.mount(root, readFixture("config-v2-organisasi.json"));
  assert.equal(previous.getScreen(), "intro");
  assert.equal(Object.keys(next.getAnswers()).length, 12);
  assert.equal(next.getProgress().answeredCount, 0);
  assert.equal(root.children.length, 2);
  next.destroy();
});

test("invalid remount preserves the prior instance and its answers", () => {
  const config = readFixture("config-v2-akademik.json");
  config.questions = [config.questions[0]];
  const root = createRoot();
  const handle = SurveiRenderer.mount(root, config);
  const app = root.children[1];
  const consent = app.querySelector('[data-action="consent"]');
  consent.checked = true;
  app.dispatch("change", consent);
  app.dispatch("click", app.querySelector('[data-action="begin"]'));

  const answer = app.querySelector('input[name="answer-0"]');
  answer.value = "Ya";
  answer.checked = true;
  app.dispatch("change", answer);
  const before = handle.getAnswers();
  const previousChildren = root.children.slice();
  const invalid = clone(config);
  invalid.survey = {};

  assert.throws(() => SurveiRenderer.mount(root, invalid), /survey\.title/);
  assert.deepEqual(handle.getAnswers(), before);
  assert.equal(handle.getScreen(), "questions");
  assert.deepEqual(root.children, previousChildren);
});

test("legacy IDs remain stable with generated and explicit mappings", () => {
  const config = readFixture("legacy-mitra-auto.json");
  const options = {
    legacySurveyId: "stable-survey",
    legacyQuestionIds: { first_visit: "persistent-first-visit" }
  };
  const first = SurveiRenderer.mount(createRoot(), config, options);
  const second = SurveiRenderer.mount(createRoot(), config, options);
  const firstIds = Object.keys(first.getAnswers());
  const secondIds = Object.keys(second.getAnswers());
  assert.deepEqual(firstIds, secondIds);
  assert.equal(firstIds[0], "persistent-first-visit");
  assert.equal(firstIds[1], "legacy:stable-survey:last_service");
});
