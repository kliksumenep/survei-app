import "../../shared/survei-renderer.js";
import { OnlineApi } from "./online-api.js";

const CATEGORIES = [
  ["academic-research", "Perguruan Tinggi & Peneliti Akademik"],
  ["government-public", "Instansi Pemerintah & Layanan Publik"],
  ["business", "Perusahaan & Dunia Usaha"],
  ["health", "Rumah Sakit, Klinik & Lembaga Kesehatan"],
  ["human-resources", "SDM & Ketenagakerjaan"],
  ["research-consulting", "Lembaga Riset & Konsultan Survei"],
  ["education", "Sekolah & Lembaga Pendidikan"],
  ["organization", "Organisasi, Asosiasi & Kelembagaan"],
  ["community", "LSM, Yayasan & Pemberdayaan Masyarakat"],
  ["tourism-event", "Pariwisata, Event & Perhotelan"]
];

const CATEGORY_BY_CODE = [
  [/^M10-AKA|AKADEMIK/i, "academic-research"],
  [/^M10-PEM|PEMERINTAH/i, "government-public"],
  [/^M10-BIS|BISNIS|MITRA-AUTO/i, "business"],
  [/^M10-KES|KESEHATAN/i, "health"],
  [/^M10-SDM|SDM/i, "human-resources"],
  [/^M10-RIS|RISET/i, "research-consulting"],
  [/^M10-DIK|PENDIDIKAN/i, "education"],
  [/^M10-ORG|ORGANISASI/i, "organization"],
  [/^M10-MAS|PEMBERDAYAAN/i, "community"],
  [/^M10-PAR|PARIWISATA/i, "tourism-event"],
  [/^B2-PEM/i, "government-public"],
  [/^B2-BIS/i, "business"],
  [/^B2-KES/i, "health"],
  [/^B2-SDM/i, "human-resources"],
  [/^B2-RIS/i, "research-consulting"],
  [/^B2-DIK/i, "education"],
  [/^B2-ORG/i, "organization"],
  [/^B2-MAS/i, "community"],
  [/^B2-PAR/i, "tourism-event"]
];

const CATEGORY_FALLBACK = {
  academic: "academic-research",
  business: "business",
  organization: "organization"
};

const CATEGORY_ICONS = {
  "academic-research": "mortarboard",
  "government-public": "buildings",
  business: "briefcase",
  health: "heart-pulse",
  "human-resources": "people",
  "research-consulting": "clipboard-data",
  education: "book",
  organization: "diagram-3",
  community: "hand-thumbs-up",
  "tourism-event": "geo-alt"
};

const QUESTION_TYPE_NAMES = {
  yesno: "Ya / Tidak",
  radio: "Pilihan ganda",
  checkbox: "Kotak centang",
  scale: "Skala penilaian",
  stars: "Rating bintang",
  choice_ae: "Pilihan A–E",
  select: "Dropdown",
  toggle: "Persetujuan",
  matrix: "Matriks",
  ranking: "Urutan",
  input: "Isian",
  datetimeupload: "Tanggal, waktu, atau unggah"
};

function node(tag, className, text) {
  const item = document.createElement(tag);
  if (className) item.className = className;
  if (text !== undefined) item.textContent = text;
  return item;
}

function categoryName(categoryId) {
  return CATEGORIES.find(([id]) => id === categoryId)?.[1] || "Survei";
}

function categoryIdFor(template) {
  const code = String(template.code || "");
  const match = CATEGORY_BY_CODE.find(([pattern]) => pattern.test(code));
  return match?.[1] || CATEGORY_FALLBACK[template.category] || "organization";
}

function complexityName(value) {
  return ({
    simple: "Mudah",
    intermediate: "Menengah",
    expert: "Lanjutan"
  })[value] || "";
}

function validateConfig(config) {
  if (!config || typeof config !== "object" || Array.isArray(config) ||
      config.schemaVersion !== 2 || !Array.isArray(config.questions) ||
      !config.questions.length) {
    throw new Error("Config template tidak valid atau bukan Builder v2.");
  }
  window.SurveiRenderer.validate(config);
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function mountExamples(root, options = {}) {
  const controller = new AbortController();
  let renderController = null;
  let signal = controller.signal;
  root.classList.add("template-catalog");
  const createMode = options.createMode === true;
  let records = [];
  let selectedId = "";
  let openCategoryId = "";
  let search = "";
  let loading = true;
  let errorMessage = "";
  let warningMessage = "";
  let previewHandle = null;
  let destroyed = false;

  function clearPreview() {
    if (previewHandle) {
      previewHandle.destroy();
      previewHandle = null;
    }
  }

  function makeCatalogHeading() {
    const heading = node("header", "template-catalog__heading");
    heading.append(
      node("p", "examples-eyebrow", createMode ? "Buat Survei" : "Contoh Survei"),
      node("h1", "examples-title", createMode ? "Mau Membuat Survei Apa?" : "Mulai dari contoh yang sesuai"),
      node("p", "examples-intro", "Pilih contoh survei siap pakai sebagai titik awal. Anda dapat meninjau isi kuesioner, lalu mengubah salinannya di Builder.")
    );
    return heading;
  }

  function renderSearch() {
    const searchLabel = node("label", "template-catalog__search");
    searchLabel.appendChild(node("span", "", "Cari template dari semua kategori"));
    const input = document.createElement("input");
    input.type = "search";
    input.name = "search";
    input.placeholder = "Misalnya: layanan publik, pasien, pelanggan";
    input.value = search;
    input.setAttribute("aria-label", "Cari template survei");
    input.addEventListener("input", () => {
      search = input.value;
      selectedId = "";
      render();
      const restored = root.querySelector('[name="search"]');
      restored?.focus();
      if (restored) restored.setSelectionRange(search.length, search.length);
    }, { signal });
    searchLabel.appendChild(input);
    return searchLabel;
  }

  function filteredRecords() {
    const query = search.trim().toLocaleLowerCase("id-ID");
    return records.filter(record =>
      `${record.title} ${record.description} ${record.category}`
        .toLocaleLowerCase("id-ID").includes(query)
    );
  }

  function featuredRecords() {
    const categoryOrder = [
      "business",
      "academic-research",
      "government-public",
      "health",
      "human-resources",
      "education",
      "organization",
      "research-consulting",
      "community",
      "tourism-event"
    ];
    return [...records]
      .sort((left, right) =>
        categoryOrder.indexOf(left.categoryId) - categoryOrder.indexOf(right.categoryId) ||
        left.title.localeCompare(right.title, "id")
      )
      .slice(0, 4);
  }

  function renderMedia(record, className) {
    const media = node("div", className);
    media.setAttribute("aria-hidden", "true");
    const icon = node("i", `bi bi-${CATEGORY_ICONS[record.categoryId] || "clipboard-check"}`);
    icon.setAttribute("aria-hidden", "true");
    media.appendChild(icon);
    if (record.thumbnailUrl) {
      const image = document.createElement("img");
      image.src = record.thumbnailUrl;
      image.alt = "";
      image.loading = "lazy";
      image.addEventListener("error", () => image.remove(), { once: true, signal });
      media.prepend(image);
    }
    return media;
  }

  function makePreviewButton(record, compact) {
    const preview = node(
      "button",
      `dashboard-button secondary ${compact ? "template-action--compact" : ""}`,
      "Preview"
    );
    preview.type = "button";
    preview.addEventListener("click", () => {
      selectedId = record.id;
      render();
    }, { signal });
    return preview;
  }

  function makeUseButton(record, compact) {
    const use = node(
      "button",
      `dashboard-button ${compact ? "template-action--compact" : ""}`,
      "Gunakan Template"
    );
    use.type = "button";
    use.addEventListener("click", () => {
      window.dispatchEvent(new CustomEvent("survei:use-master", {
        detail: { config: clone(record.config), title: record.title }
      }));
    }, { signal });
    return use;
  }

  function renderTemplateCard(record, compact = false) {
    const card = node("article", compact ? "template-card template-card--compact" : "template-card");
    const media = renderMedia(
      record,
      compact ? "template-card__media template-card__media--compact" : "template-card__media"
    );
    const copy = node("div", "template-card__copy");
    copy.append(
      node("span", "examples-category", record.category),
      node(compact ? "h3" : "h2", "", record.title),
      node("p", "", record.description || "Contoh survei siap disesuaikan dengan kebutuhan Anda.")
    );
    if (record.complexity) {
      copy.appendChild(node("span", "template-card__complexity", record.complexity));
    }
    const actions = node(
      "div",
      compact ? "template-card__actions template-card__actions--compact" : "template-card__actions"
    );
    actions.append(makePreviewButton(record, compact), makeUseButton(record, compact));
    card.append(media, copy, actions);
    return card;
  }

  function renderCategories() {
    const section = node("section", "template-categories");
    const heading = node("div", "template-categories__heading");
    heading.append(
      node("h2", "", "Jelajahi Berdasarkan Kategori"),
      node("p", "", "Pilih satu kategori untuk melihat template yang tersedia.")
    );
    section.appendChild(heading);
    const list = node("div", "template-category-list");

    CATEGORIES.forEach(([id, label]) => {
      const categoryRecords = records.filter(record => record.categoryId === id);
      const isOpen = openCategoryId === id;
      const item = node("section", "template-category");
      const trigger = node("button", "template-category__trigger");
      trigger.type = "button";
      trigger.dataset.category = id;
      trigger.setAttribute("aria-expanded", String(isOpen));
      trigger.setAttribute("aria-controls", `template-category-panel-${id}`);
      const title = node("span", "template-category__title", label);
      const meta = node("span", "template-category__meta");
      meta.append(
        node("span", "template-category__count", String(categoryRecords.length)),
        node("i", `bi bi-chevron-${isOpen ? "up" : "down"}`)
      );
      trigger.append(title, meta);
      trigger.addEventListener("click", () => {
        openCategoryId = isOpen ? "" : id;
        render();
        root.querySelector(`[data-category="${id}"]`)?.focus();
      }, { signal });
      item.appendChild(trigger);

      const panel = node("div", "template-category__panel");
      panel.id = `template-category-panel-${id}`;
      panel.hidden = !isOpen;
      if (categoryRecords.length) {
        categoryRecords.forEach(record => panel.appendChild(renderTemplateCard(record, true)));
      } else {
        panel.appendChild(node("p", "template-category__empty", "Belum ada template terbit di kategori ini."));
      }
      item.appendChild(panel);
      list.appendChild(item);
    });
    section.appendChild(list);
    return section;
  }

  function renderPreview(record) {
    const page = node("section", "template-preview");
    const back = node("button", "dashboard-button secondary template-preview__back", "Kembali ke Katalog");
    back.type = "button";
    back.addEventListener("click", () => {
      selectedId = "";
      render();
    }, { signal });

    const hero = node("header", "template-preview__hero");
    hero.append(
      node("span", "examples-category", record.category),
      node("h1", "", record.title),
      node("p", "", record.description || "Contoh survei siap disesuaikan dengan kebutuhan Anda.")
    );
    if (record.complexity) hero.appendChild(node("span", "template-card__complexity", record.complexity));

    const identity = node("section", "template-preview__identity");
    identity.append(
      node("h2", "", "Tentang survei ini"),
      node("p", "", record.config.survey?.description || record.description || "Contoh instrumen survei."),
      node("p", "template-preview__info", record.config.survey?.surveyInfo || "Silakan sesuaikan pengantar dan sasaran responden sebelum digunakan.")
    );
    if (Array.isArray(record.config.survey?.criteria) && record.config.survey.criteria.length) {
      const criteria = node("ul", "template-preview__criteria");
      record.config.survey.criteria.forEach(item => criteria.appendChild(node("li", "", item)));
      identity.append(node("h3", "", "Sasaran responden"), criteria);
    }

    const questions = node("section", "template-preview__questions");
    questions.append(
      node("h2", "", `Gambaran kuesioner · ${record.config.questions.length} pertanyaan`)
    );
    const questionList = node("ol", "template-preview__question-list");
    record.config.questions.forEach(question => {
      const item = node("li", "template-preview__question");
      item.append(
        node("span", "", question.title || "Pertanyaan"),
        node("small", "", QUESTION_TYPE_NAMES[question.type] || "Jawaban")
      );
      questionList.appendChild(item);
    });
    questions.appendChild(questionList);

    const rendererSection = node("details", "template-preview__live");
    const summary = node("summary", "", "Lihat tampilan kuesioner");
    const renderer = node("div", "template-preview__renderer");
    rendererSection.append(summary, renderer);
    rendererSection.addEventListener("toggle", () => {
      if (rendererSection.open && !previewHandle) {
        try {
          previewHandle = window.SurveiRenderer.mount(renderer, clone(record.config), {
            disableFileUploads: true
          });
        } catch (error) {
          renderer.appendChild(node("p", "dashboard-notice is-error", `Preview tidak dapat dimuat: ${error.message}`));
        }
      }
    }, { signal });

    const actions = node("div", "template-preview__actions");
    const use = makeUseButton(record, false);
    actions.append(back, use);
    page.append(back, hero, identity, questions, rendererSection, actions);
    return page;
  }

  function render() {
    if (destroyed) return;
    renderController?.abort();
    renderController = new AbortController();
    signal = renderController.signal;
    clearPreview();
    const children = [makeCatalogHeading()];
    if (errorMessage) {
      const error = node("p", "dashboard-notice is-error", errorMessage);
      error.setAttribute("role", "alert");
      const retry = node("button", "dashboard-button secondary", "Coba muat lagi");
      retry.type = "button";
      retry.addEventListener("click", () => void load(), { signal });
      children.push(error, retry);
    } else {
      if (warningMessage) {
        const warning = node("p", "dashboard-notice is-error", warningMessage);
        warning.setAttribute("role", "alert");
        const retry = node("button", "dashboard-button secondary", "Coba muat lagi");
        retry.type = "button";
        retry.addEventListener("click", () => void load(), { signal });
        children.push(warning, retry);
      }
      if (selectedId) {
        const record = records.find(item => item.id === selectedId);
        if (record) children.push(renderPreview(record));
      } else {
        children.push(renderSearch());
        if (loading) {
          children.push(node("p", "dashboard-loading", "Memuat template dari katalog…"));
        } else if (search.trim()) {
          const results = filteredRecords();
          const resultSection = node("section", "template-search-results");
          resultSection.appendChild(node("h2", "", `${results.length} hasil pencarian`));
          if (results.length) {
            const list = node("div", "template-category__items");
            results.forEach(record => list.appendChild(renderTemplateCard(record, true)));
            resultSection.appendChild(list);
          } else {
            resultSection.appendChild(node("p", "dashboard-empty", "Tidak ada template yang cocok. Coba kata kunci lain."));
          }
          children.push(resultSection);
        } else {
          const featured = featuredRecords();
          const featuredSection = node("section", "template-featured");
          const featuredHeading = node("div", "template-featured__heading");
          featuredHeading.append(
            node("h2", "", "Template Pilihan"),
            node("p", "", "Rekomendasi awal dari berbagai kebutuhan survei.")
          );
          featuredSection.appendChild(featuredHeading);
          if (featured.length) {
            const list = node("div", "template-featured__grid");
            featured.forEach(record => list.appendChild(renderTemplateCard(record)));
            featuredSection.appendChild(list);
          } else {
            featuredSection.appendChild(node("p", "dashboard-empty", "Belum ada template yang diterbitkan."));
          }
          children.push(featuredSection, renderCategories());
        }
      }
    }
    root.replaceChildren(...children);
  }

  async function load() {
    loading = true;
    errorMessage = "";
    warningMessage = "";
    render();
    try {
      if (!OnlineApi.isConfigured()) throw new Error("Katalog template membutuhkan koneksi Supabase.");
      const templates = await OnlineApi.listPublishedMasterTemplates();
      const published = templates.filter(template => template.status === "published");
      const issues = [];
      const versionIds = [];
      published.forEach(template => {
        if (!template.current_version_id) {
          const error = new Error(`Master ${template.code} tidak memiliki versi aktif.`);
          error.code = "MASTER_ACTIVE_VERSION_POINTER_MISSING";
          console.error(`Gagal memuat versi aktif Master ${template.code}:`, error);
          issues.push({ code: template.code, reason: "versi aktif tidak ditemukan" });
        } else {
          versionIds.push(template.current_version_id);
        }
      });
      const versions = await OnlineApi.getMasterTemplateVersionsByIds(versionIds);
      const versionsById = new Map(versions.map(version => [version.id, version]));
      records = [];
      published.forEach(template => {
        if (!template.current_version_id) return;
        const version = versionsById.get(template.current_version_id);
        if (!version) {
          const error = new Error(`Versi aktif Master ${template.code} tidak ditemukan.`);
          error.code = "MASTER_ACTIVE_VERSION_MISSING";
          console.error(`Gagal memuat versi aktif Master ${template.code}:`, error);
          issues.push({ code: template.code, reason: "versi aktif tidak ditemukan" });
          return;
        }
        if (version.template_id !== template.id) {
          const error = new Error(`Versi aktif Master ${template.code} tidak cocok dengan Master.`);
          error.code = "MASTER_ACTIVE_VERSION_MISMATCH";
          console.error(`Relasi versi aktif Master ${template.code} tidak cocok:`, error);
          issues.push({ code: template.code, reason: "versi aktif tidak cocok dengan Master" });
          return;
        }
        try {
          validateConfig(version.config);
        } catch (error) {
          console.error(`Config Master ${template.code} tidak valid:`, error);
          issues.push({ code: template.code, reason: "konfigurasi Builder tidak valid" });
          return;
        }
        const config = version.config;
        const categoryId = categoryIdFor(template);
        records.push({
          id: template.id,
          title: template.name,
          categoryId,
          category: categoryName(categoryId),
          description: template.description || "",
          complexity: complexityName(template.complexity),
          thumbnailUrl: template.thumbnail_url || "",
          config
        });
      });
      if (issues.length) {
        warningMessage = `${issues.length} Master tidak dapat ditampilkan: ${
          issues.map(issue => `${issue.code} (${issue.reason})`).join(", ")
        }.`;
        if (!records.length) {
          errorMessage = warningMessage;
          warningMessage = "";
        }
      }
    } catch (error) {
      console.error("Gagal memuat katalog template:", error);
      errorMessage = OnlineApi.authMessage(error, "general");
      records = [];
    } finally {
      loading = false;
      render();
    }
  }

  render();
  void load();
  return {
    refresh: load,
    destroy() {
      destroyed = true;
      controller.abort();
      renderController?.abort();
      clearPreview();
      root.replaceChildren();
      root.classList.remove("template-catalog");
    }
  };
}
