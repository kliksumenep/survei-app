import {
  DEMO_DATASET_STATUS,
  DEMO_DATA_SOURCE,
  DEMO_DISCLAIMER,
  DEMO_BADGE_LABEL
} from "./demo-dataset.js";

export const DEMO_REPORT_ENGINE_VERSION = "1.0.0";
export const DEMO_REPORT_SCHEMA_VERSION = 1;
export const DEMO_REPORT_TEMPLATE_TYPES = Object.freeze({
  ACADEMIC: "academic",
  PROFESSIONAL: "professional"
});

const TEMPLATE_DEFINITIONS = Object.freeze({
  academic: Object.freeze({
    label: "Laporan Akademik",
    version: 1,
    sections: Object.freeze([
      ["cover", "Sampul", true],
      ["executive_summary", "Ringkasan Eksekutif", true],
      ["introduction", "Pendahuluan", true],
      ["methodology", "Metodologi", true],
      ["respondent_profile", "Profil Responden", true],
      ["results", "Hasil Survei", true],
      ["interpretation", "Analisis dan Interpretasi", true],
      ["conclusion", "Kesimpulan", true],
      ["recommendations", "Rekomendasi", true],
      ["limitations", "Keterbatasan", true],
      ["appendices", "Lampiran", false]
    ])
  }),
  professional: Object.freeze({
    label: "Laporan Profesional",
    version: 1,
    sections: Object.freeze([
      ["cover", "Sampul", true],
      ["executive_summary", "Ringkasan Eksekutif", true],
      ["purpose_scope", "Tujuan dan Ruang Lingkup", true],
      ["methodology", "Metodologi", true],
      ["respondent_profile", "Profil Responden", true],
      ["key_findings", "Temuan Utama", true],
      ["results", "Hasil Survei", true],
      ["interpretation", "Analisis dan Insight", true],
      ["conclusion", "Kesimpulan", true],
      ["recommendations", "Rekomendasi Praktis", true],
      ["action_plan", "Rencana Tindak Lanjut", false],
      ["limitations", "Keterbatasan", true],
      ["appendices", "Lampiran", false]
    ])
  })
});

const EDITABLE_NARRATIVE_SECTIONS = new Set([
  "introduction",
  "purpose_scope",
  "interpretation",
  "conclusion",
  "recommendations",
  "action_plan"
]);

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function copyJson(value) {
  return JSON.parse(JSON.stringify(value));
}

function requireDemoInputs(scenario, analysis) {
  if (!isRecord(scenario) ||
      scenario.readiness !== "ready" ||
      scenario.data_source !== DEMO_DATA_SOURCE ||
      scenario.data_status !== DEMO_DATASET_STATUS) {
    throw new TypeError("Report Engine hanya menerima skenario demo yang siap.");
  }
  if (!isRecord(analysis) ||
      analysis.scenario_id !== scenario.scenario_id ||
      analysis.dataset_id !== scenario.dataset_id ||
      analysis.master_template_id !== scenario.master_reference?.id ||
      analysis.master_snapshot_version_id !== scenario.master_snapshot?.version_id ||
      analysis.data_source !== DEMO_DATA_SOURCE ||
      analysis.data_status !== DEMO_DATASET_STATUS ||
      !Array.isArray(analysis.computed_from_response_ids) ||
      analysis.response_count !== analysis.computed_from_response_ids.length ||
      !Array.isArray(analysis.questions) ||
      !Array.isArray(analysis.findings) ||
      !Array.isArray(analysis.recommendations) ||
      !Array.isArray(analysis.cross_tabs) ||
      !Array.isArray(analysis.profile_distributions)) {
    throw new TypeError("Report Engine memerlukan hasil analisis demo yang cocok dan lengkap.");
  }

  const allowedIds = new Set(scenario.synthetic_responses.map(response => response.synthetic_response_id));
  if (new Set(analysis.computed_from_response_ids).size !== analysis.computed_from_response_ids.length ||
      analysis.computed_from_response_ids.some(id => !allowedIds.has(id))) {
    throw new TypeError("Laporan hanya menerima ID respons sintetis milik skenario ini.");
  }
}

function sectionContent(sectionId, scenario, analysis, metadata, reportDate) {
  const questions = scenario.master_snapshot.snapshot.questions.map(question => ({
    question_id: question.questionId,
    title: question.title,
    type: question.type,
    required: Boolean(question.required),
    options: question.typeSettings?.[question.type]?.options || null,
    rows: question.typeSettings?.[question.type]?.rows || null,
    columns: question.typeSettings?.[question.type]?.cols || null
  }));
  switch (sectionId) {
    case "cover":
      return {
        logo_url: metadata.logoUrl || null,
        platform_identity: "Survei App",
        organization: metadata.organization || null,
        author: metadata.author || null,
        title: scenario.name,
        survey_period: metadata.surveyPeriod || null,
        report_date: reportDate,
        badge: DEMO_BADGE_LABEL,
        disclaimer: DEMO_DISCLAIMER
      };
    case "executive_summary":
      return {
        purpose: scenario.description,
        respondent_count: analysis.response_count,
        findings: copyJson(analysis.findings),
        conclusion_basis: copyJson(analysis.findings),
        recommendations: copyJson(analysis.recommendations)
      };
    case "introduction":
    case "purpose_scope":
      return {
        purpose: scenario.description,
        question_count: questions.length,
        indicators: questions.map(question => ({
          question_id: question.question_id,
          title: question.title
        }))
      };
    case "methodology":
      return {
        data_source: analysis.data_source,
        data_status: analysis.data_status,
        respondent_count: analysis.response_count,
        response_ids: [...analysis.computed_from_response_ids],
        master_template_id: scenario.master_reference.id,
        master_snapshot_version_id: scenario.master_snapshot.version_id,
        master_snapshot_version: scenario.master_snapshot.version_number,
        collection_period: metadata.surveyPeriod || null,
        population: null,
        sample_method: "Profil dipilih berdasarkan tag relevansi skenario dari dataset sintetis.",
        collection_method: "Jawaban dibentuk secara in-memory untuk demonstrasi, bukan dikumpulkan dari lapangan.",
        analysis_methods: [
          "Distribusi frekuensi dan persentase berdasarkan jawaban yang valid.",
          "Statistik deskriptif untuk pertanyaan skala/rating yang dapat dinilai numerik.",
          "Tabulasi silang hanya ketika variasi variabel memenuhi syarat."
        ]
      };
    case "respondent_profile":
      return {
        respondent_count: analysis.response_count,
        distributions: copyJson(analysis.profile_distributions)
      };
    case "key_findings":
    case "interpretation":
      return {
        findings: copyJson(analysis.findings),
        cross_tabs: copyJson(analysis.cross_tabs),
        ai_interpretation: null,
        ai_status: analysis.ai_interpretation_todo
      };
    case "results": {
      const statistics = copyJson(analysis.questions);
      const charts = statistics.flatMap(question => {
        if (question.distribution?.length) {
          return [{
            chart_id: `${question.question_id}-distribution`,
            title: question.title,
            chart_type: "bar",
            question_id: question.question_id,
            data: question.distribution,
            source: `analysis.questions.${question.question_id}.distribution`
          }];
        }
        return (question.rows || []).map((row, index) => ({
          chart_id: `${question.question_id}-row-${index + 1}`,
          title: row.label,
          chart_type: "bar",
          question_id: question.question_id,
          data: row.distribution,
          source: `analysis.questions.${question.question_id}.rows.${index}.distribution`
        }));
      });
      return {
        statistics,
        charts,
        cross_tabs: copyJson(analysis.cross_tabs)
      };
    }
    case "conclusion":
      return { evidence: copyJson(analysis.findings) };
    case "recommendations":
      return { items: copyJson(analysis.recommendations) };
    case "action_plan":
      return { items: [], status: "not_configured" };
    case "limitations":
      return {
        items: [
          "Seluruh profil dan jawaban merupakan data sintetis; hasil tidak mewakili survei lapangan.",
          "Populasi target dan periode pengumpulan tidak tersedia pada dataset demo.",
          "Jawaban terbuka dihitung jumlahnya, tetapi belum dianalisis secara kualitatif.",
          "Interpretasi AI belum dijalankan."
        ]
      };
    case "appendices":
      return {
        master_template_id: scenario.master_reference.id,
        master_snapshot_version_id: scenario.master_snapshot.version_id,
        questions
      };
    default:
      throw new TypeError(`Bagian laporan tidak dikenal: ${sectionId}.`);
  }
}

export function defaultDemoReportTemplate(scenario) {
  return scenario?.scenario_key === "akademik"
    ? DEMO_REPORT_TEMPLATE_TYPES.ACADEMIC
    : DEMO_REPORT_TEMPLATE_TYPES.PROFESSIONAL;
}

export function createDemoReportDocument({
  scenario,
  analysis,
  templateType = defaultDemoReportTemplate(scenario),
  metadata = {},
  generatedAt = new Date().toISOString(),
  narrativeEdits = {}
}) {
  requireDemoInputs(scenario, analysis);
  const template = TEMPLATE_DEFINITIONS[templateType];
  if (!template) throw new TypeError(`Template laporan tidak dikenal: ${templateType}.`);
  if (!isRecord(metadata) || !isRecord(narrativeEdits)) {
    throw new TypeError("Metadata dan narasi laporan harus berupa object.");
  }
  for (const [field, value] of Object.entries(metadata)) {
    if (value !== undefined && value !== null &&
        (typeof value !== "string" || value.length > 500)) {
      throw new TypeError(`Metadata ${field} harus berupa teks maksimal 500 karakter.`);
    }
  }
  for (const [sectionId, text] of Object.entries(narrativeEdits)) {
    if (!EDITABLE_NARRATIVE_SECTIONS.has(sectionId) ||
        typeof text !== "string" || text.length > 10000) {
      throw new TypeError(`Narasi ${sectionId} tidak valid atau melebihi 10.000 karakter.`);
    }
  }
  const timestamp = new Date(generatedAt);
  if (!Number.isFinite(timestamp.getTime())) throw new TypeError("Tanggal pembuatan laporan tidak valid.");
  const normalizedDate = timestamp.toISOString();
  const reportDate = metadata.reportDate || normalizedDate.slice(0, 10);
  const parsedReportDate = new Date(`${reportDate}T00:00:00.000Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(reportDate) ||
      !Number.isFinite(parsedReportDate.getTime()) ||
      parsedReportDate.toISOString().slice(0, 10) !== reportDate) {
    throw new TypeError("Tanggal laporan harus menggunakan format YYYY-MM-DD yang valid.");
  }
  const sections = template.sections.map(([id, title, required]) => ({
    id,
    title,
    required,
    disclaimer: DEMO_DISCLAIMER,
    narrative_editable: EDITABLE_NARRATIVE_SECTIONS.has(id),
    narrative: typeof narrativeEdits[id] === "string" ? narrativeEdits[id] : "",
    content: sectionContent(id, scenario, analysis, metadata, reportDate)
  }));
  const findSection = id => sections.find(section => section.id === id);

  return {
    report_id: `${scenario.scenario_id}-${templateType}-report-v1`,
    report_type: `${templateType}_survey_report`,
    report_schema_version: DEMO_REPORT_SCHEMA_VERSION,
    report_engine_version: DEMO_REPORT_ENGINE_VERSION,
    template: {
      id: templateType,
      label: template.label,
      version: template.version,
      category: scenario.master_snapshot.snapshot.survey?.category || null
    },
    metadata: {
      generated_at: normalizedDate,
      report_date: reportDate,
      organization: metadata.organization || null,
      author: metadata.author || null,
      survey_period: metadata.surveyPeriod || null
    },
    scenario_id: scenario.scenario_id,
    dataset_id: scenario.dataset_id,
    master_template_id: scenario.master_reference.id,
    master_snapshot_version_id: scenario.master_snapshot.version_id,
    source_response_ids: [...analysis.computed_from_response_ids],
    data_source: DEMO_DATA_SOURCE,
    data_status: DEMO_DATASET_STATUS,
    title: scenario.name,
    response_count: analysis.response_count,
    sections,
    findings: findSection("key_findings")?.content.findings ||
      findSection("executive_summary").content.findings,
    question_statistics: findSection("results").content.statistics,
    cross_tabs: findSection("results").content.cross_tabs,
    recommendations: findSection("recommendations").content.items,
    ai_interpretation: null,
    ai_interpretation_todo: analysis.ai_interpretation_todo,
    presentation: {
      data_source: DEMO_DATA_SOURCE,
      data_status: DEMO_DATASET_STATUS,
      badge: DEMO_BADGE_LABEL,
      disclaimer: DEMO_DISCLAIMER
    }
  };
}

export function editDemoReportNarrative(report, sectionId, text) {
  if (!isRecord(report) ||
      report.data_source !== DEMO_DATA_SOURCE ||
      report.data_status !== DEMO_DATASET_STATUS ||
      !Array.isArray(report.sections)) {
    throw new TypeError("Editor hanya menerima dokumen laporan demo.");
  }
  if (typeof text !== "string" || text.length > 10000) {
    throw new TypeError("Narasi harus berupa teks maksimal 10.000 karakter.");
  }
  const target = report.sections.find(section => section.id === sectionId);
  if (!target || !target.narrative_editable) {
    throw new TypeError("Bagian ini tidak menyediakan penyuntingan narasi.");
  }
  return {
    ...report,
    sections: report.sections.map(section =>
      section.id === sectionId ? { ...section, narrative: text } : section
    )
  };
}
