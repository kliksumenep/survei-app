export const PRODUCTION_REPORT_ENGINE_VERSION = "1.0.0";
export const PRODUCTION_REPORT_SCHEMA_VERSION = 1;
export const PRODUCTION_DATA_SOURCE = "real";
export const PRODUCTION_DATA_STATUS = "REAL_SURVEY";
export const PRODUCTION_REPORT_DISCLAIMER =
  "LAPORAN SURVEI NYATA. Angka dan respons pada laporan berasal dari data produksi yang sah.";

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function questionId(question) {
  return question?.questionId || question?.key || question?.id || "";
}

function questionSettings(question) {
  return isRecord(question?.typeSettings?.[question.type])
    ? question.typeSettings[question.type]
    : {};
}

function validAnswer(value) {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  if (isRecord(value)) return Object.keys(value).length > 0;
  return true;
}

function numericValue(question, value) {
  const settings = questionSettings(question);
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const scaled = settings.options?.findIndex(option => option === value);
    if (scaled >= 0 && /^[-+]?\d+/.test(value)) return Number.parseFloat(value);
    const parsed = Number.parseFloat(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

function frequency(values, denominator) {
  const counts = new Map();
  values.forEach(value => counts.set(value, (counts.get(value) || 0) + 1));
  return Array.from(counts, ([value, count]) => ({
    value,
    count,
    percentage: denominator ? Number(((count / denominator) * 100).toFixed(2)) : 0
  }));
}

function highestDistributionItem(distribution) {
  if (!Array.isArray(distribution) || distribution.length === 0) return null;
  let highest = null;
  distribution.forEach(item => {
    if (!item || !Number.isInteger(item.count) || item.count <= 0) return;
    if (!highest || item.count > highest.count) highest = item;
  });
  return highest;
}

function formatIndonesianInteger(value) {
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(Number(value) || 0);
}

function formatIndonesianPercentage(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "0%";
  const formatted = new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: Number.isInteger(number) ? 0 : 1,
    maximumFractionDigits: 1
  }).format(number);
  return `${formatted}%`;
}

function getActiveSnapshot(project) {
  if (!project || !Array.isArray(project.versions)) return null;
  if (!project.latestPublishedVersionId) return null;
  return project.versions.find(version => version.id === project.latestPublishedVersionId) || null;
}

export function prepareProductionReportResponses(project, responses) {
  if (!isRecord(project)) throw new TypeError("Data proyek produksi tidak valid.");
  if (!Array.isArray(responses)) throw new TypeError("Respons produksi harus berupa daftar.");
  const activeSnapshot = getActiveSnapshot(project);
  if (!activeSnapshot) {
    return {
      activeSnapshot: null,
      responses: [],
      status: "not_published",
      message: "Survei belum memiliki versi aktif atau belum dipublikasikan."
    };
  }
  const activeResponses = responses.filter(response =>
    response?.survey_version_id === activeSnapshot.id
  );
  if (activeResponses.length === 0) {
    return {
      activeSnapshot,
      responses: [],
      status: "no_responses",
      message: "Belum ada respons tersimpan untuk versi aktif survei."
    };
  }
  return {
    activeSnapshot,
    responses: activeResponses,
    status: "ready",
    message: ""
  };
}

function analyzeQuestion(question, responses) {
  const id = questionId(question);
  const answers = responses.map(response => response.answers?.[id]);
  const settings = questionSettings(question);

  if (question.type === "matrix") {
    const rows = (settings.rows || []).map(row => {
      const values = answers
        .map(answer => isRecord(answer) ? answer[row] : "")
        .filter(validAnswer);
      return {
        label: row,
        valid_response_count: values.length,
        distribution: frequency(values, values.length)
      };
    });
    return {
      question_id: id,
      title: question.title || "Pertanyaan",
      type: question.type,
      rows
    };
  }

  if (question.type === "checkbox") {
    const options = settings.options || [];
    const selected = answers.filter(Array.isArray).filter(values =>
      values.length > 0 &&
      values.every(value => options.includes(value))
    );
    return {
      question_id: id,
      title: question.title || "Pertanyaan",
      type: question.type,
      valid_response_count: selected.length,
      distribution: options.map(option => {
        const count = selected.filter(values => values.includes(option)).length;
        return {
          value: option,
          count,
          percentage: selected.length ? Number(((count / selected.length) * 100).toFixed(2)) : 0
        };
      })
    };
  }

  if (["input", "textarea", "datetimeupload", "ranking"].includes(question.type)) {
    const valid = answers.filter(validAnswer);
    return {
      question_id: id,
      title: question.title || "Pertanyaan",
      type: question.type,
      valid_response_count: valid.length,
      distribution: []
    };
  }

  const values = answers.filter(validAnswer);
  let distribution = [];
  if (question.type === "radio" || question.type === "select" || question.type === "toggle" ||
      question.type === "yesno" || question.type === "choice_ae" ||
      question.type === "scale" || question.type === "stars") {
    distribution = frequency(values, values.length);
  }

  const numeric = values
    .map(value => numericValue(question, value))
    .filter(value => Number.isFinite(value));
  const descriptive = numeric.length ? {
    count: numeric.length,
    mean: Number((numeric.reduce((sum, value) => sum + value, 0) / numeric.length).toFixed(2)),
    median: (() => {
      const sorted = [...numeric].sort((a, b) => a - b);
      const middle = Math.floor(sorted.length / 2);
      return sorted.length % 2
        ? sorted[middle]
        : Number(((sorted[middle - 1] + sorted[middle]) / 2).toFixed(2));
    })(),
    minimum: Math.min(...numeric),
    maximum: Math.max(...numeric)
  } : null;

  return {
    question_id: id,
    title: question.title || "Pertanyaan",
    type: question.type,
    valid_response_count: values.length,
    distribution,
    descriptive_statistics: descriptive
  };
}

export function createProductionReportDocument(project, responses) {
  const prepared = prepareProductionReportResponses(project, responses);
  const snapshot = prepared.activeSnapshot;
  if (!snapshot) {
    return {
      report_id: `${project.id || "survei"}-real-report-v1`,
      report_type: "real_survey_report",
      report_schema_version: PRODUCTION_REPORT_SCHEMA_VERSION,
      report_engine_version: PRODUCTION_REPORT_ENGINE_VERSION,
      template: {
        id: project.category === "academic" ? "academic" : "professional",
        label: project.category === "academic" ? "Laporan Akademik" : "Laporan Profesional",
        version: 1,
        category: project.category || null
      },
      title: project.title || "Survei",
      data_source: PRODUCTION_DATA_SOURCE,
      data_status: PRODUCTION_DATA_STATUS,
      source_response_ids: [],
      response_count: 0,
      status: prepared.status,
      status_message: prepared.message,
      sections: [],
      findings: [],
      question_statistics: [],
      cross_tabs: [],
      recommendations: [],
      metadata: {
        generated_at: new Date().toISOString(),
        report_date: new Date().toISOString().slice(0, 10),
        organization: null,
        author: null,
        survey_period: null
      },
      presentation: {
        data_source: PRODUCTION_DATA_SOURCE,
        data_status: PRODUCTION_DATA_STATUS,
        badge: "DATA RESPON NYATA",
        disclaimer: PRODUCTION_REPORT_DISCLAIMER
      }
    };
  }

  const questions = Array.isArray(snapshot.snapshot?.questions)
    ? snapshot.snapshot.questions
    : [];
  const activeResponses = prepared.responses;
  const questionStats = questions.map(question => analyzeQuestion(question, activeResponses));
  const findings = questionStats.flatMap(question => {
    if (!question.distribution?.length) return [];
    const top = highestDistributionItem(question.distribution);
    if (!top) return [];
    return [{
      question_id: question.question_id,
      text: `Pada pertanyaan "${question.title}", nilai "${top.value}" paling banyak dipilih (${formatIndonesianInteger(top.count)} dari ${formatIndonesianInteger(question.valid_response_count)} jawaban; ${formatIndonesianPercentage(top.percentage)}).`
    }];
  });
  const recommendations = [];
  const appendixQuestions = questions.map(question => ({
    question_id: questionId(question),
    title: question.title || "Pertanyaan",
    type: question.type,
    required: Boolean(question.required)
  }));
  const templateId = project.category === "academic" ? "academic" : "professional";
  const templateLabel = templateId === "academic" ? "Laporan Akademik" : "Laporan Profesional";
  const sections = [
    {
      id: "cover",
      title: "Sampul",
      required: true,
      disclaimer: PRODUCTION_REPORT_DISCLAIMER,
      content: {
        platform_identity: "Survei App",
        title: project.title || "Survei",
        organization: null,
        author: null,
        report_date: new Date().toISOString().slice(0, 10),
        survey_period: null,
        badge: "DATA RESPON NYATA",
        disclaimer: PRODUCTION_REPORT_DISCLAIMER
      }
    },
    {
      id: "methodology",
      title: "Metodologi",
      required: true,
      disclaimer: PRODUCTION_REPORT_DISCLAIMER,
      content: {
        data_source: PRODUCTION_DATA_SOURCE,
        data_status: PRODUCTION_DATA_STATUS,
        respondent_count: activeResponses.length,
        master_template_id: project.id,
        master_snapshot_version_id: snapshot.id,
        master_snapshot_version: snapshot.versionNumber,
        collection_period: null,
        population: null,
        sample_method: "Respons produksi yang tersimpan dan cocok dengan versi aktif.",
        collection_method: "Pengumpulan respons melalui tautan survei publik.",
        analysis_methods: [
          "Distribusi frekuensi dan persentase berdasarkan respons valid.",
          "Statistik deskriptif untuk pertanyaan numerik yang tersedia.",
          "Lampiran instrumen menggunakan snapshot versi aktif."
        ]
      }
    },
    {
      id: "results",
      title: "Hasil Survei",
      required: true,
      disclaimer: PRODUCTION_REPORT_DISCLAIMER,
      content: {
        statistics: clone(questionStats),
        charts: questionStats.flatMap(question =>
          question.distribution?.length
            ? [{
                chart_id: `${question.question_id}-distribution`,
                title: question.title,
                chart_type: "bar",
                question_id: question.question_id,
                data: clone(question.distribution)
              }]
            : []
        ),
        cross_tabs: []
      }
    },
    {
      id: "conclusion",
      title: "Kesimpulan",
      required: true,
      disclaimer: PRODUCTION_REPORT_DISCLAIMER,
      content: {
        evidence: clone(findings),
        status: findings.length ? "available" : "not_available"
      }
    },
    {
      id: "recommendations",
      title: "Rekomendasi",
      required: true,
      disclaimer: PRODUCTION_REPORT_DISCLAIMER,
      content: {
        items: [],
        status: "not_configured",
        message: "Rekomendasi belum tersedia karena tidak ada interpretasi yang disahkan."
      }
    },
    {
      id: "limitations",
      title: "Keterbatasan",
      required: true,
      disclaimer: PRODUCTION_REPORT_DISCLAIMER,
      content: {
        items: [
          "Laporan dibentuk dari respons produksi yang tersedia pada versi aktif.",
          "Tidak semua pertanyaan menghasilkan distribusi atau ringkasan deskriptif.",
          "Interpretasi substantif dan rekomendasi belum disahkan.",
          "Respons lintas versi perlu dianalisis secara terpisah."
        ]
      }
    },
    {
      id: "appendices",
      title: "Lampiran",
      required: false,
      disclaimer: PRODUCTION_REPORT_DISCLAIMER,
      content: {
        master_template_id: project.id,
        master_snapshot_version_id: snapshot.id,
        questions: appendixQuestions
      }
    }
  ];

  const reportDate = new Date().toISOString().slice(0, 10);
  return {
    report_id: `${project.id}-real-report-v1`,
    report_type: "real_survey_report",
    report_schema_version: PRODUCTION_REPORT_SCHEMA_VERSION,
    report_engine_version: PRODUCTION_REPORT_ENGINE_VERSION,
    template: {
      id: templateId,
      label: templateLabel,
      version: 1,
      category: project.category || null
    },
    metadata: {
      generated_at: new Date().toISOString(),
      report_date: reportDate,
      organization: null,
      author: null,
      survey_period: null
    },
    title: project.title || "Survei",
    scenario_id: null,
    dataset_id: null,
    master_template_id: project.id,
    master_snapshot_version_id: snapshot.id,
    source_response_ids: activeResponses.map(response => response.id),
    data_source: PRODUCTION_DATA_SOURCE,
    data_status: PRODUCTION_DATA_STATUS,
    response_count: activeResponses.length,
    status: prepared.status,
    status_message: prepared.message,
    sections,
    findings,
    question_statistics: clone(questionStats),
    cross_tabs: [],
    recommendations,
    ai_interpretation: null,
    ai_interpretation_todo: "Interpretasi dan rekomendasi substantif belum disahkan.",
    presentation: {
      data_source: PRODUCTION_DATA_SOURCE,
      data_status: PRODUCTION_DATA_STATUS,
      badge: "DATA RESPON NYATA",
      disclaimer: PRODUCTION_REPORT_DISCLAIMER
    }
  };
}
