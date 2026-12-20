import { DEMO_DATASET_STATUS, DEMO_DATA_SOURCE } from "./demo-dataset.js";

const ACADEMIC_CATEGORY = "academic";
const ORDERED_OPTION_TYPES = new Set([
  "yesno",
  "radio",
  "checkbox",
  "scale",
  "choice_ae",
  "select"
]);
const RAW_RESPONSE_KEYS = new Set([
  "answers",
  "realResponses",
  "response_records",
  "responses",
  "synthetic_responses"
]);
const INPUT_KEYS = new Set(["analysis", "report", "snapshot"]);

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isPresent(value) {
  return value !== null && value !== undefined &&
    !(typeof value === "string" && value.trim() === "") &&
    !(Array.isArray(value) && value.length === 0) &&
    !(isRecord(value) && Object.keys(value).length === 0);
}

function copyJson(value) {
  return JSON.parse(JSON.stringify(value));
}

function assertNoRawResponseArrays(value, path = "input", seen = new WeakSet()) {
  if (value === null || typeof value !== "object") return;
  if (seen.has(value)) return;
  seen.add(value);

  for (const [key, nestedValue] of Object.entries(value)) {
    if (RAW_RESPONSE_KEYS.has(key) &&
        (Array.isArray(nestedValue) || key === "answers")) {
      throw new TypeError(`Adapter tidak menerima data respons mentah pada ${path}.${key}.`);
    }
    assertNoRawResponseArrays(nestedValue, `${path}.${key}`, seen);
  }
}

function mismatch(reasons) {
  return {
    status: "mismatch",
    mismatch_reasons: [...new Set(reasons)],
    cover: null,
    kpis: {
      respondent_count: null,
      question_count: null
    },
    methodology: null,
    respondent_profile: null,
    findings: {
      summary: [],
      total_count: 0,
      indicator: null,
      all: []
    },
    recommendations: [],
    results: [],
    appendices: null
  };
}

function getSectionContent(report, sectionId) {
  const section = Array.isArray(report.sections)
    ? report.sections.find(item => item?.id === sectionId)
    : null;
  return isRecord(section?.content) ? section.content : {};
}

function sameIds(left, right) {
  if (!Array.isArray(left) || !Array.isArray(right) || left.length !== right.length) {
    return false;
  }
  const leftIds = new Set(left);
  const rightIds = new Set(right);
  return leftIds.size === left.length && rightIds.size === right.length &&
    left.every(id => rightIds.has(id));
}

function distributionMatches(left, right) {
  if (!Array.isArray(left) || !Array.isArray(right) || left.length !== right.length) {
    return false;
  }
  const rightByValue = new Map(right.map(item => [String(item?.value), item]));
  return rightByValue.size === right.length &&
    new Set(left.map(item => String(item?.value))).size === left.length &&
    left.every(item => {
      const match = rightByValue.get(String(item?.value));
      return match &&
        match.count === item.count &&
        match.percentage === item.percentage;
    });
}

function questionStatisticsMatch(reportQuestions, analysisQuestions) {
  if (!Array.isArray(reportQuestions) || !Array.isArray(analysisQuestions) ||
      reportQuestions.length !== analysisQuestions.length) {
    return false;
  }
  const analysisById = new Map(analysisQuestions.map(question => [question?.question_id, question]));
  if (analysisById.size !== analysisQuestions.length) return false;

  return reportQuestions.every(question => {
    const source = analysisById.get(question?.question_id);
    if (!source || question.title !== source.title || question.type !== source.type ||
        question.valid_response_count !== source.valid_response_count ||
        JSON.stringify(question.descriptive_statistics ?? null) !==
          JSON.stringify(source.descriptive_statistics ?? null) ||
        !distributionMatches(question.distribution || [], source.distribution || [])) {
      return false;
    }
    if (!Array.isArray(question.rows) && !Array.isArray(source.rows)) return true;
    if (!Array.isArray(question.rows) || !Array.isArray(source.rows) ||
        question.rows.length !== source.rows.length) {
      return false;
    }
    const sourceRows = new Map(source.rows.map(row => [row?.label, row]));
    return sourceRows.size === source.rows.length && question.rows.every(row => {
      const sourceRow = sourceRows.get(row?.label);
      return sourceRow &&
        row.valid_response_count === sourceRow.valid_response_count &&
        distributionMatches(row.distribution || [], sourceRow.distribution || []);
    });
  });
}

function narrativeItemsMatch(reportItems, analysisItems) {
  return Array.isArray(reportItems) && Array.isArray(analysisItems) &&
    reportItems.length === analysisItems.length &&
    reportItems.every((item, index) => {
      const source = analysisItems[index];
      return item?.question_id === source?.question_id &&
        item?.text === source?.text &&
        ["basis_value", "basis_count"].every(key =>
          JSON.stringify(item?.[key] ?? null) === JSON.stringify(source?.[key] ?? null)
        );
    });
}

function validateSourceMatch(report, analysis, snapshot) {
  const reasons = [];
  const questions = snapshot.snapshot?.questions;

  if (report.template?.id !== ACADEMIC_CATEGORY ||
      report.report_type !== "academic_survey_report" ||
      report.template?.category !== ACADEMIC_CATEGORY ||
      snapshot.snapshot?.survey?.category !== ACADEMIC_CATEGORY) {
    reasons.push("academic_demo_required");
  }
  if (report.scenario_id !== analysis.scenario_id ||
      report.dataset_id !== analysis.dataset_id) {
    reasons.push("report_analysis_identity_mismatch");
  }
  if (!Number.isInteger(report.response_count) ||
      report.response_count !== analysis.response_count) {
    reasons.push("response_count_mismatch");
  }
  const masterIds = [
    snapshot.template_id,
    analysis.master_template_id,
    report.master_template_id
  ].filter(isPresent);
  if (!isPresent(snapshot.version_id) ||
      !isPresent(report.master_snapshot_version_id) ||
      report.master_snapshot_version_id !== snapshot.version_id ||
      analysis.master_snapshot_version_id !== snapshot.version_id ||
      new Set(masterIds).size > 1) {
    reasons.push("snapshot_identity_mismatch");
  }
  if (!isRecord(snapshot.snapshot) || snapshot.snapshot.schemaVersion !== 2 ||
      !Array.isArray(questions)) {
    reasons.push("complete_snapshot_questions_unavailable");
  }
  if (!Array.isArray(analysis.computed_from_response_ids) ||
      !Array.isArray(report.source_response_ids) ||
      analysis.response_count !== analysis.computed_from_response_ids.length ||
      !sameIds(report.source_response_ids, analysis.computed_from_response_ids)) {
    reasons.push("response_source_identity_mismatch");
  }
  if (!questionStatisticsMatch(report.question_statistics, analysis.questions)) {
    reasons.push("report_analysis_statistics_mismatch");
  }

  if (Array.isArray(questions) &&
      Array.isArray(report.question_statistics) &&
      Array.isArray(analysis.questions)) {
    const snapshotIds = questions.map(question => question?.questionId);
    const reportIds = report.question_statistics.map(question => question?.question_id);
    const analysisIds = analysis.questions.map(question => question?.question_id);
    if (snapshotIds.some(id => !isPresent(id)) ||
        questions.some(question =>
          !isRecord(question) ||
          typeof question.title !== "string" ||
          !question.title.trim() ||
          typeof question.type !== "string" ||
          typeof question.required !== "boolean"
        ) ||
        new Set(snapshotIds).size !== snapshotIds.length ||
        !sameIds(snapshotIds, reportIds) ||
        !sameIds(snapshotIds, analysisIds)) {
      reasons.push("snapshot_question_statistics_mismatch");
    }
  }

  if (!Array.isArray(report.findings) || !Array.isArray(analysis.findings) ||
      !Array.isArray(report.recommendations) ||
      !Array.isArray(analysis.recommendations)) {
    reasons.push("findings_or_recommendations_unavailable");
  } else if (!narrativeItemsMatch(report.findings, analysis.findings) ||
      !narrativeItemsMatch(report.recommendations, analysis.recommendations)) {
    reasons.push("report_analysis_narrative_mismatch");
  }
  if (!Array.isArray(report.sections) ||
      !report.sections.some(section => section?.id === "cover") ||
      !report.sections.some(section => section?.id === "methodology")) {
    reasons.push("required_report_sections_unavailable");
  }

  return reasons;
}

function explicitValue(primary, secondary) {
  if (isPresent(primary)) return primary;
  if (isPresent(secondary)) return secondary;
  return undefined;
}

function createCover(report) {
  const coverContent = getSectionContent(report, "cover");
  const metadata = isRecord(report.metadata) ? report.metadata : {};
  const cover = {};

  for (const [key, value] of Object.entries({
    title: report.title,
    platform_identity: coverContent.platform_identity,
    report_date: explicitValue(metadata.report_date, coverContent.report_date),
    organization: explicitValue(metadata.organization, coverContent.organization),
    author: explicitValue(metadata.author, coverContent.author),
    survey_period: explicitValue(metadata.survey_period, coverContent.survey_period),
    logo_url: coverContent.logo_url,
    badge: coverContent.badge,
    disclaimer: coverContent.disclaimer
  })) {
    if (isPresent(value)) cover[key] = value;
  }
  return cover;
}

function methodologyField(value, required) {
  if (isPresent(value)) {
    return { value: copyJson(value), status: "available" };
  }
  return required
    ? { value: "Belum diisi", status: "unfilled" }
    : undefined;
}

function createMethodology(report) {
  const content = getSectionContent(report, "methodology");
  const methodology = {
    data_source: methodologyField(content.data_source, true),
    data_status: methodologyField(content.data_status, true),
    respondent_count: methodologyField(content.respondent_count, true),
    collection_method: methodologyField(content.collection_method, true),
    analysis_methods: methodologyField(content.analysis_methods, true)
  };

  for (const key of ["collection_period", "population", "sample_method"]) {
    const value = methodologyField(content[key], false);
    if (value) methodology[key] = value;
  }
  return methodology;
}

function getConfiguredCategories(question) {
  const settings = question.typeSettings?.[question.type] || {};
  if (ORDERED_OPTION_TYPES.has(question.type)) {
    if (!Array.isArray(settings.options) ||
        settings.options.some(value => typeof value !== "string") ||
        new Set(settings.options).size !== settings.options.length) {
      return null;
    }
    return settings.options.map(value => ({ value, label: value }));
  }
  if (question.type === "stars") {
    if (!Number.isInteger(settings.count) || settings.count < 1 || settings.count > 10) {
      return null;
    }
    return Array.from({ length: settings.count }, (_, index) => {
      const value = String(index + 1);
      return { value, label: value };
    });
  }
  return undefined;
}

function categoryKey(value) {
  return String(value);
}

function createDistribution(statistics, categories) {
  if (!Number.isInteger(statistics.valid_response_count) ||
      statistics.valid_response_count < 0 ||
      !Array.isArray(statistics.distribution)) {
    return null;
  }
  const observed = new Map();
  for (const item of statistics.distribution) {
    if (!isRecord(item) || !Number.isInteger(item.count) || item.count < 0 ||
        item.count > statistics.valid_response_count ||
        !Number.isFinite(item.percentage) || item.percentage < 0 || item.percentage > 100) {
      return null;
    }
    const key = categoryKey(item.value);
    if (observed.has(key)) return null;
    observed.set(key, item);
  }

  if (categories === undefined) {
    return statistics.distribution.map(item => ({
      value: copyJson(item.value),
      label: String(item.value),
      count: item.count,
      percentage: statistics.valid_response_count === 0 ? "—" : item.percentage,
      percentage_available: statistics.valid_response_count > 0
    }));
  }
  if (!Array.isArray(categories)) return null;

  const configuredKeys = new Set(categories.map(category => categoryKey(category.value)));
  if (observed.size !== Array.from(observed.keys()).filter(key => configuredKeys.has(key)).length) {
    return null;
  }

  const result = [];
  for (const category of categories) {
    const item = observed.get(categoryKey(category.value));
    if (statistics.valid_response_count === 0 && item?.count > 0) return null;
    result.push({
      value: copyJson(category.value),
      label: category.label,
      count: item ? item.count : 0,
      percentage: statistics.valid_response_count === 0 || !item
        ? "—"
        : item.percentage,
      percentage_available: statistics.valid_response_count > 0 && Boolean(item)
    });
  }
  return result;
}

function createMatrixRows(question, statistics, settings) {
  if (!Array.isArray(settings.rows) || !Array.isArray(settings.cols) ||
      !Array.isArray(statistics.rows) ||
      settings.rows.some(value => typeof value !== "string") ||
      settings.cols.some(value => typeof value !== "string") ||
      new Set(settings.rows).size !== settings.rows.length ||
      new Set(settings.cols).size !== settings.cols.length) {
    return null;
  }
  const statsByLabel = new Map(statistics.rows.map(row => [row?.label, row]));
  if (statsByLabel.size !== statistics.rows.length ||
      statsByLabel.size !== settings.rows.length ||
      settings.rows.some(label => !statsByLabel.has(label))) {
    return null;
  }

  const categoryConfig = settings.cols.map(value => ({ value, label: value }));
  const rows = settings.rows.map((label, statementIndex) => {
    const row = statsByLabel.get(label);
    if (!Number.isInteger(row.valid_response_count) || row.valid_response_count < 0) {
      return null;
    }
    const distribution = createDistribution({
      valid_response_count: row.valid_response_count,
      distribution: row.distribution
    }, categoryConfig);
    if (!distribution) return null;
    return {
      statement_label: label,
      statement_index: statementIndex,
      valid_response_count: row.valid_response_count,
      categories: distribution
    };
  });
  return rows.every(Boolean) ? rows : null;
}

function createQuestionResult(question, statistics) {
  const configuredCategories = getConfiguredCategories(question);
  if (configuredCategories === null) return null;
  const result = {
    question_id: question.questionId,
    title: question.title,
    type: question.type
  };

  if (question.type === "matrix") {
    const rows = createMatrixRows(
      question,
      statistics,
      question.typeSettings?.matrix || {}
    );
    if (!rows) return null;
    result.rows = rows;
    return result;
  }

  if (!Number.isInteger(statistics.valid_response_count) ||
      statistics.valid_response_count < 0) {
    return null;
  }
  const distribution = createDistribution(statistics, configuredCategories);
  if (!distribution) return null;
  if (question.type === "checkbox") {
    const configOrder = new Map(
      configuredCategories.map((category, index) => [categoryKey(category.value), index])
    );
    distribution.sort((left, right) =>
      right.count - left.count ||
      configOrder.get(categoryKey(left.value)) - configOrder.get(categoryKey(right.value))
    );
  }
  result.valid_response_count = statistics.valid_response_count;
  result.distribution = distribution;
  if (question.type === "checkbox") {
    result.note =
      `Boleh memilih lebih dari satu. Persentase dihitung dari ${statistics.valid_response_count} responden valid; total persentase dapat melebihi 100%.`;
  }
  if (isRecord(statistics.descriptive_statistics)) {
    result.descriptive_statistics = copyJson(statistics.descriptive_statistics);
  }
  return result;
}

function attachQuestionTitle(item, questionById) {
  const question = questionById.get(item.question_id);
  const result = {
    question_id: item.question_id,
    text: item.text
  };
  if (question) result.question_title = question.title;
  return result;
}

function createFindings(report, questionById) {
  const all = report.findings.map(item => attachQuestionTitle(item, questionById));
  const totalCount = report.findings.length;
  return {
    summary: all.slice(0, 5),
    total_count: totalCount,
    indicator: totalCount > 5
      ? `Menampilkan 5 dari ${totalCount} temuan. Seluruh temuan tersedia pada bagian Hasil.`
      : null,
    all
  };
}

function createRecommendations(report, questionById) {
  return report.recommendations.map(item => {
    const result = attachQuestionTitle(item, questionById);
    for (const key of ["basis_value", "basis_count"]) {
      if (Object.prototype.hasOwnProperty.call(item, key)) result[key] = copyJson(item[key]);
    }
    return result;
  });
}

function validateNarrativeItems(items) {
  return items.every(item => isRecord(item) &&
    typeof item.question_id === "string" &&
    typeof item.text === "string");
}

function createAppendices(report, analysis, snapshot, questions) {
  const sourceData = {};
  const masterId = explicitValue(
    report.master_template_id,
    explicitValue(analysis.master_template_id, snapshot.template_id)
  );
  const snapshotId = explicitValue(
    report.master_snapshot_version_id,
    analysis.master_snapshot_version_id
  );
  if (isPresent(masterId)) sourceData.master_template_id = masterId;
  if (isPresent(snapshotId)) sourceData.master_snapshot_version_id = snapshotId;

  return {
    source_data: sourceData,
    questions: questions.map(question => ({
      question_id: question.questionId,
      title: question.title,
      type: question.type,
      required: Boolean(question.required)
    }))
  };
}

/**
 * Creates a detached, renderer-ready model. `mismatch` results contain no renderable source data.
 * A category percentage is numeric only when supplied by the analysis engine; unavailable values
 * use the contract dash (`—`) and `percentage_available: false`.
 *
 * @param {{report: Object, analysis: Object, snapshot: Object}} input
 * @returns {Object} A ready view-model or an explicit source/configuration mismatch.
 */
export function createDemoAcademicReportViewModel(input, ...extraArguments) {
  if (extraArguments.length > 0 || !isRecord(input)) {
    throw new TypeError("Adapter memerlukan satu object berisi report, analysis, dan snapshot.");
  }
  assertNoRawResponseArrays(input);
  if (Object.keys(input).some(key => !INPUT_KEYS.has(key)) ||
      !["report", "analysis", "snapshot"].every(key =>
        Object.prototype.hasOwnProperty.call(input, key)
      )) {
    throw new TypeError("Adapter hanya menerima report, analysis, dan snapshot.");
  }

  const { report, analysis, snapshot } = input;
  if (!isRecord(report) || !isRecord(analysis) || !isRecord(snapshot)) {
    throw new TypeError("Report, analysis, dan snapshot harus berupa object.");
  }
  if (report.data_source !== DEMO_DATA_SOURCE ||
      report.data_status !== DEMO_DATASET_STATUS ||
      analysis.data_source !== DEMO_DATA_SOURCE ||
      analysis.data_status !== DEMO_DATASET_STATUS) {
    throw new TypeError("Adapter hanya menerima report dan analysis Demo sintetis.");
  }

  const mismatchReasons = validateSourceMatch(report, analysis, snapshot);
  if (mismatchReasons.length) return mismatch(mismatchReasons);

  const questions = snapshot.snapshot.questions;
  const questionById = new Map(questions.map(question => [question.questionId, question]));
  if (!validateNarrativeItems(report.findings) ||
      !validateNarrativeItems(report.recommendations)) {
    return mismatch(["invalid_findings_or_recommendations"]);
  }

  const statisticsById = new Map(
    analysis.questions.map(statistics => [statistics.question_id, statistics])
  );
  const results = questions.map(question =>
    createQuestionResult(question, statisticsById.get(question.questionId))
  );
  if (results.some(result => !result)) {
    return mismatch(["question_distribution_configuration_mismatch"]);
  }

  const profileContent = getSectionContent(report, "respondent_profile");
  const profileDistributions = analysis.profile_distributions;
  if (!Array.isArray(profileDistributions)) {
    return mismatch(["profile_aggregates_unavailable"]);
  }

  return {
    status: "ready",
    mismatch_reasons: [],
    cover: createCover(report),
    kpis: {
      respondent_count: report.response_count,
      question_count: questions.length
    },
    methodology: createMethodology(report),
    respondent_profile: {
      data_status: report.data_status,
      respondent_count: isPresent(profileContent.respondent_count)
        ? profileContent.respondent_count
        : report.response_count,
      distributions: copyJson(profileDistributions)
    },
    findings: createFindings(report, questionById),
    recommendations: createRecommendations(report, questionById),
    results,
    appendices: createAppendices(report, analysis, snapshot, questions)
  };
}
