const INTERNAL_ANSWER_KEYS = new Set(["__surveiApp"]);

function questionId(question) {
  return question?.questionId || question?.key || question?.id || "";
}

function questionLabel(question, index) {
  return `${index + 1}. ${question?.title || question?.q || "Pertanyaan"}`;
}

export function responseViewState({ loading = false, error = "", items = [] } = {}) {
  if (loading) return "loading";
  if (error) return "error";
  return items.length ? "ready" : "empty";
}

export function matchesResponseFilters(response, filters = {}) {
  const search = typeof filters.responseId === "string" ? filters.responseId.trim().toLowerCase() : "";
  if (search && String(response.id).toLowerCase() !== search) return false;
  if (!response.submitted_at && (filters.fromDate || filters.toDate)) return false;
  const submittedAt = new Date(response.submitted_at);
  if (Number.isNaN(submittedAt.getTime())) return !filters.fromDate && !filters.toDate;
  const localDate = [
    submittedAt.getFullYear(),
    String(submittedAt.getMonth() + 1).padStart(2, "0"),
    String(submittedAt.getDate()).padStart(2, "0")
  ].join("-");
  if (filters.fromDate && localDate < filters.fromDate) return false;
  if (filters.toDate && localDate > filters.toDate) return false;
  return true;
}

function answerText(value) {
  if (value === null || value === undefined || value === "") return "—";
  if (Array.isArray(value)) return value.length ? value.map(answerText).join("; ") : "—";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function csvAnswer(value) {
  if (value === null || value === undefined || value === "" ||
      Array.isArray(value) && value.length === 0) return "";
  return answerText(value);
}

export function responseDetailRows(response) {
  const answers = response?.answers && typeof response.answers === "object" &&
    !Array.isArray(response.answers) ? response.answers : {};
  const questions = Array.isArray(response?.snapshot?.questions) ? response.snapshot.questions : [];
  const rows = [];
  const knownIds = new Set();
  questions.forEach((question, index) => {
    const id = questionId(question);
    if (!id) return;
    knownIds.add(id);
    rows.push({
      label: questionLabel(question, index),
      value: Object.prototype.hasOwnProperty.call(answers, id)
        ? answerText(answers[id])
        : "Tidak dijawab"
    });
  });
  Object.entries(answers).forEach(([id, value]) => {
    if (knownIds.has(id) || INTERNAL_ANSWER_KEYS.has(id)) return;
    rows.push({ label: `Jawaban tambahan (${id})`, value: answerText(value) });
  });
  return rows;
}

function csvCell(value) {
  let text = value === null || value === undefined ? "" : String(value);
  if (/^[\s]*[=+\-@]/.test(text)) text = "'" + text;
  return `"${text.replace(/"/g, '""')}"`;
}

function responseQuestionColumns(responses) {
  const columns = new Map();
  responses.forEach(response => {
    const questions = Array.isArray(response.snapshot?.questions) ? response.snapshot.questions : [];
    questions.forEach((question, index) => {
      const id = questionId(question);
      if (!id) return;
      const key = `${response.survey_version_id}:${id}`;
      if (!columns.has(key)) {
        columns.set(key, {
          key,
          versionNumber: response.version_number,
          label: questionLabel(question, index)
        });
      }
    });
    const answers = response.answers && typeof response.answers === "object" &&
      !Array.isArray(response.answers) ? response.answers : {};
    Object.keys(answers).forEach(id => {
      if (INTERNAL_ANSWER_KEYS.has(id) || questions.some(question => questionId(question) === id)) return;
      const key = `${response.survey_version_id}:${id}`;
      if (!columns.has(key)) {
        columns.set(key, {
          key,
          versionNumber: response.version_number,
          label: `Jawaban tambahan (${id})`
        });
      }
    });
  });
  const distinctVersions = new Set(responses.map(response => response.survey_version_id)).size;
  return Array.from(columns.values()).map(column => ({
    ...column,
    header: distinctVersions > 1
      ? `Versi ${column.versionNumber || "tidak diketahui"} · ${column.label}`
      : column.label
  }));
}

export function buildResponsesCsv(responses) {
  if (!Array.isArray(responses)) throw new TypeError("Data respons untuk ekspor harus berupa daftar.");
  const columns = responseQuestionColumns(responses);
  const headers = ["ID Respons", "Waktu Pengiriman", "Versi Survei", ...columns.map(column => column.header)];
  const lines = [headers.map(csvCell).join(",")];
  responses.forEach(response => {
    const answers = response.answers && typeof response.answers === "object" &&
      !Array.isArray(response.answers) ? response.answers : {};
    const questionIds = new Set(
      (Array.isArray(response.snapshot?.questions) ? response.snapshot.questions : [])
        .map(questionId)
        .filter(Boolean)
    );
    const values = [
      response.id,
      response.submitted_at,
      response.version_number ? `Versi ${response.version_number}` : "Versi tidak diketahui",
      ...columns.map(column => {
        const [versionId, ...idParts] = column.key.split(":");
        const id = idParts.join(":");
        return versionId === response.survey_version_id &&
          (questionIds.has(id) || Object.prototype.hasOwnProperty.call(answers, id))
          ? csvAnswer(answers[id])
          : "";
      })
    ];
    lines.push(values.map(csvCell).join(","));
  });
  return `\uFEFF${lines.join("\r\n")}`;
}
