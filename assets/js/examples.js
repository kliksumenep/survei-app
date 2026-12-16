import "../../shared/survei-renderer.js";
import { OnlineApi } from "./online-api.js";

const LOCAL_EXAMPLES = [
  {
    code: "MITRA-AUTO",
    category: "Bisnis",
    title: "Kepuasan pelanggan Mitra Auto",
    description: "Contoh survei layanan bengkel, pengalaman pelanggan, dan evaluasi layanan.",
    previewHref: "/masters/bisnis/survei-app-master-mitra-auto.html",
    configHref: "/masters/bisnis/survei-app-master-mitra-auto.json",
    adminOnly: true
  },
  {
    code: "AKADEMIK",
    category: "Akademik",
    title: "Contoh survei akademik",
    description: "Contoh alur survei akademik yang dapat dijadikan referensi untuk penelitian.",
    previewHref: "/masters/akademik/survei-app-master-contoh.html",
    configHref: "/masters/akademik/survei-app-master-contoh.json",
    adminOnly: false
  }
];

function node(tag, className, text) {
  const item = document.createElement(tag);
  if (className) item.className = className;
  if (text !== undefined) item.textContent = text;
  return item;
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function categoryName(category) {
  const names = {
    academic: "Akademik",
    business: "Bisnis",
    organization: "Organisasi dan Kelembagaan"
  };
  return names[category] || String(category || "Master Contoh");
}

function validateConfig(config, versionTwoOnly) {
  if (!config || typeof config !== "object" || Array.isArray(config) ||
      !Array.isArray(config.questions) || !config.questions.length) {
    throw new Error("Format data Master tidak valid.");
  }
  const schemaVersion = Number(config.schemaVersion);
  if (versionTwoOnly ? schemaVersion !== 2 : ![1, 2].includes(schemaVersion)) {
    throw new Error("Schema version data Master tidak didukung.");
  }
}

export function mountExamples(root) {
  const controller = new AbortController();
  const previewDialog = document.createElement("dialog");
  previewDialog.className = "examples-preview-dialog";
  previewDialog.setAttribute("aria-labelledby", "examples-preview-title");

  const dialogHeader = node("div", "examples-preview-dialog__header");
  const previewTitle = node("h2", "", "");
  previewTitle.id = "examples-preview-title";
  const close = node("button", "dashboard-button secondary", "Tutup preview");
  close.type = "button";
  const previewError = node("p", "examples-preview-error", "");
  previewError.hidden = true;
  const rendererRoot = node("div", "examples-preview-renderer");
  rendererRoot.hidden = true;
  const frame = document.createElement("iframe");
  frame.title = "Preview responden";
  frame.loading = "lazy";
  frame.referrerPolicy = "no-referrer";
  frame.setAttribute("sandbox", "allow-forms allow-scripts");
  dialogHeader.append(previewTitle, close);
  previewDialog.append(dialogHeader, previewError, rendererRoot, frame);
  root.replaceChildren(
    node("p", "examples-eyebrow", "Contoh Survei"),
    node("h2", "examples-title", "Mulai dari contoh yang dekat dengan kebutuhan Anda"),
    node("p", "examples-intro", "Lihat preview responden, lalu gunakan contoh sebagai project baru yang dapat diedit."),
    node("p", "dashboard-loading", "Memuat katalog Master…"),
    previewDialog
  );

  let previewHandle = null;
  let destroyed = false;

  function clearPreview() {
    if (previewHandle) {
      previewHandle.destroy();
      previewHandle = null;
    }
    rendererRoot.replaceChildren();
    rendererRoot.hidden = true;
    frame.hidden = false;
    frame.src = "about:blank";
    previewError.textContent = "";
    previewError.hidden = true;
  }

  close.addEventListener("click", () => previewDialog.close(), { signal: controller.signal });
  previewDialog.addEventListener("close", clearPreview, { signal: controller.signal });

  function showPreview(record) {
    clearPreview();
    previewTitle.textContent = record.title + " — Preview responden";
    frame.title = record.title + " — Preview responden";
    try {
      if (record.source === "remote") {
        validateConfig(record.config, true);
        frame.hidden = true;
        rendererRoot.hidden = false;
        previewHandle = window.SurveiRenderer.mount(rendererRoot, clone(record.config), {
          disableFileUploads: true
        });
      } else {
        frame.src = record.previewHref;
      }
    } catch (error) {
      previewError.textContent = "Preview gagal dimuat: " + error.message;
      previewError.hidden = false;
    }
    previewDialog.showModal();
  }

  function createCard(record) {
    const card = node("article", "examples-card");
    const copy = node("div", "examples-card__copy");
    copy.append(
      node("span", "examples-category", record.category),
      node("h3", "", record.title),
      node("p", "", record.description || "Master Contoh untuk memulai project survei.")
    );
    const status = node("p", "examples-load-status");
    status.setAttribute("role", "status");
    if (record.source === "remote") {
        status.textContent = record.config
          ? `${record.status === "draft" ? "Draft · khusus admin" : "Terbit"} · ${record.config.questions.length} pertanyaan`
          : "Config versi aktif belum tersedia.";
    } else {
      status.textContent = `Contoh lokal · ${record.config.questions.length} pertanyaan`;
    }

    const actions = node("div", "examples-actions");
    const preview = node("button", "dashboard-button secondary", "Preview");
    preview.type = "button";
    preview.disabled = !record.config;
    preview.addEventListener("click", () => showPreview(record), { signal: controller.signal });

    const use = node("button", "dashboard-button", "Gunakan Master");
    use.type = "button";
    use.disabled = !record.config;
    use.addEventListener("click", () => {
      if (!record.config) return;
      window.dispatchEvent(new CustomEvent("survei:use-master", {
        detail: { config: record.config, title: record.title }
      }));
    }, { signal: controller.signal });

    actions.append(preview, use);
    card.append(copy, status, actions);
    return card;
  }

  function render(records, notice, localErrors) {
    if (destroyed) return;
    const children = [
      node("p", "examples-eyebrow", "Contoh Survei"),
      node("h2", "examples-title", "Mulai dari contoh yang dekat dengan kebutuhan Anda"),
      node("p", "examples-intro", "Lihat preview responden, lalu gunakan contoh sebagai project baru yang dapat diedit.")
    ];
    if (notice) {
      const noticeNode = node("p", "dashboard-notice", notice);
      noticeNode.setAttribute("role", "status");
      children.push(noticeNode);
    }
    if (localErrors && localErrors.length) {
      const error = node("p", "dashboard-notice is-error", "Sebagian Master lokal gagal dimuat: " + localErrors.join("; "));
      error.setAttribute("role", "alert");
      children.push(error);
    }
    const list = node("div", "examples-list");
    if (records.length) {
      records.forEach(record => list.appendChild(createCard(record)));
    } else {
      list.appendChild(node("p", "dashboard-empty", "Belum ada Master Contoh yang tersedia untuk akun ini."));
    }
    children.push(list, previewDialog);
    root.replaceChildren(...children);
  }

  async function loadLocalExamples(isAdmin) {
    const results = await Promise.all(LOCAL_EXAMPLES
      .filter(example => !example.adminOnly || isAdmin)
      .map(async example => {
        try {
          const response = await fetch(example.configHref, { signal: controller.signal });
          if (!response.ok) throw new Error("HTTP " + response.status);
          const config = await response.json();
          validateConfig(config, false);
          return {
            record: {
              ...example,
              config,
              source: "local",
              status: "local"
            }
          };
        } catch (error) {
          if (error.name === "AbortError") return { error: null };
          return { error: `${example.code}: ${error.message}` };
        }
      }));
    return {
      records: results.flatMap(result => result.record ? [result.record] : []),
      errors: results.flatMap(result => result.error ? [result.error] : [])
    };
  }

  async function loadRemoteExamples() {
    if (!OnlineApi.isConfigured()) throw new Error("Supabase belum dikonfigurasi.");
    const user = await OnlineApi.getUser();
    const isAdmin = user ? await OnlineApi.isMasterTemplateAdmin() : false;
    const templates = isAdmin
      ? await OnlineApi.listMasterTemplates()
      : await OnlineApi.listPublishedMasterTemplates();
    const visibleTemplates = templates.filter(template =>
      isAdmin || template.status === "published"
    );
    const records = await Promise.all(visibleTemplates.map(async template => {
      let config = null;
      if (template.current_version_id) {
        config = await OnlineApi.getMasterTemplateVersion(template.id, template.current_version_id);
        validateConfig(config, true);
      }
      return {
        id: template.id,
        code: template.code,
        title: template.name,
        category: categoryName(template.category),
        description: template.description || "",
        status: template.status,
        config,
        source: "remote"
      };
    }));
    return { records, isAdmin };
  }

  async function load() {
    try {
      const remote = await loadRemoteExamples();
      render(remote.records, "", []);
    } catch (error) {
      let isAdmin = false;
      try {
        const user = await OnlineApi.getUser();
        isAdmin = Boolean(user && await OnlineApi.isMasterTemplateAdmin());
      } catch {
        isAdmin = false;
      }
      const local = await loadLocalExamples(isAdmin);
      render(
        local.records,
        `Supabase tidak dapat digunakan (${error.message}). Katalog menampilkan Master lokal yang dapat diakses.`,
        local.errors
      );
    }
  }

  load();

  return {
    destroy() {
      destroyed = true;
      controller.abort();
      if (previewDialog.open) previewDialog.close();
      clearPreview();
      root.replaceChildren();
    }
  };
}
