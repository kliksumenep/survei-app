import "../../shared/survei-renderer.js";
import { OnlineApi } from "./online-api.js";

const CATEGORIES = [
  ["academic", "Akademik"],
  ["business", "Bisnis"],
  ["organization", "Organisasi"]
];
const COMPLEXITIES = [
  ["simple", "Sederhana"],
  ["intermediate", "Menengah"],
  ["expert", "Lanjutan"]
];
const STATUSES = {
  draft: "Draft",
  review: "Review",
  published: "Published",
  archived: "Archived"
};

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function makeButton(label, className, onClick, disabled) {
  const button = node("button", className || "master-generator__button", label);
  button.type = "button";
  button.disabled = Boolean(disabled);
  button.addEventListener("click", onClick);
  return button;
}

function textField(labelText, name, value, options) {
  const settings = options || {};
  const label = node("label", "master-generator__field", labelText);
  const input = document.createElement(settings.multiline ? "textarea" : "input");
  input.name = name;
  input.value = value || "";
  input.required = Boolean(settings.required);
  if (settings.multiline) input.rows = settings.rows || 4;
  if (settings.type) input.type = settings.type;
  label.appendChild(input);
  return label;
}

function selectField(labelText, name, options, value) {
  const label = node("label", "master-generator__field", labelText);
  const select = document.createElement("select");
  select.name = name;
  select.required = true;
  options.forEach(([optionValue, optionLabel]) => {
    const option = node("option", "", optionLabel);
    option.value = optionValue;
    select.appendChild(option);
  });
  select.value = value || options[0][0];
  label.appendChild(select);
  return label;
}

function makeId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return `master-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function defaultConfig(category) {
  return {
    schemaVersion: 2,
    surveyId: makeId(),
    slug: "",
    survey: {
      category: category || "academic",
      title: "Master Survei Baru",
      description: "",
      surveyInfo: "",
      criteria: [],
      consent: "Saya bersedia berpartisipasi secara sukarela."
    },
    organizer: {
      name: "Tim Pengelola Survei (Contoh)",
      category: "Contoh",
      responsible: { name: "Pengelola (Contoh)", role: "Penanggung Jawab Survei" },
      contacts: { whatsapp: "", email: "", location: "" }
    },
    assets: { bannerImage: "", organizerLogo: "" },
    questions: [{
      questionId: makeId(),
      type: "radio",
      title: "Pertanyaan baru",
      description: "",
      required: true,
      typeSettings: { radio: { options: ["Pilihan 1", "Pilihan 2"] } }
    }],
    publication: { latestPublishedVersionId: "", latestPublishedAt: "" },
    openGraph: { title: "", description: "", image: "" }
  };
}

function categoryLabel(value) {
  return CATEGORIES.find(([key]) => key === value)?.[1] || value || "—";
}

function complexityLabel(value) {
  return COMPLEXITIES.find(([key]) => key === value)?.[1] || value || "—";
}

export async function mountMasterGenerator(root) {
  let user = null;
  let isSuperAdmin = false;
  let templates = [];
  let loading = false;
  let saving = false;
  let errorMessage = "";
  let statusMessage = "";
  let formOpen = false;
  let editingTemplate = null;
  let formMetadata = null;
  let formConfigText = "";
  let changeNotes = "";
  let versions = [];
  let selectedVersionId = "";
  let editorDirty = false;
  let previewDialog = null;
  let previewHandle = null;
  let destroyed = false;

  function closePreview() {
    if (previewHandle) {
      previewHandle.destroy();
      previewHandle = null;
    }
    if (previewDialog) {
      if (previewDialog.open) previewDialog.close();
      previewDialog.remove();
      previewDialog = null;
    }
  }

  function showPreview(config, title) {
    closePreview();
    const dialog = document.createElement("dialog");
    dialog.className = "master-generator__preview-dialog";
    dialog.setAttribute("aria-labelledby", "master-generator-preview-title");
    const header = node("header", "master-generator__preview-header");
    header.appendChild(node("h2", "", `${title} — Preview`));
    const close = makeButton("Tutup preview", "master-generator__button secondary", () => dialog.close());
    header.appendChild(close);
    const previewRoot = node("div", "master-generator__preview-content");
    dialog.append(header, previewRoot);
    dialog.addEventListener("close", closePreview, { once: true });
    root.appendChild(dialog);
    previewDialog = dialog;
    try {
      previewHandle = window.SurveiRenderer.mount(previewRoot, config, {
        disableFileUploads: true
      });
      dialog.showModal();
    } catch (error) {
      closePreview();
      errorMessage = `Preview gagal dimuat: ${error.message}`;
      render();
    }
  }

  function setNewEditor(metadata, config, duplicateFrom) {
    editingTemplate = null;
    formMetadata = {
      code: metadata?.code || `MASTER-${Date.now().toString(36).toUpperCase()}`,
      name: metadata?.name || "Master Survei Baru",
      category: metadata?.category || "academic",
      description: metadata?.description || "",
      complexity: metadata?.complexity || "intermediate",
      thumbnail_url: metadata?.thumbnail_url || ""
    };
    formConfigText = JSON.stringify(config || defaultConfig(formMetadata.category), null, 2);
    changeNotes = duplicateFrom ? `Duplikasi dari ${duplicateFrom.code}.` : "Versi pertama.";
    versions = [];
    selectedVersionId = "";
    editorDirty = true;
    formOpen = true;
    errorMessage = "";
    statusMessage = "";
    render();
  }

  async function openEditor(template) {
    loading = true;
    errorMessage = "";
    statusMessage = "";
    render();
    try {
      versions = await OnlineApi.listMasterTemplateVersionsForSuperAdmin(template.id);
      editingTemplate = template;
      formMetadata = {
        code: template.code,
        name: template.name,
        category: template.category,
        description: template.description || "",
        complexity: template.complexity || "simple",
        thumbnail_url: template.thumbnail_url || ""
      };
      selectedVersionId = template.current_version_id || versions[0]?.id || "";
      const config = selectedVersionId
        ? await OnlineApi.getMasterTemplateVersion(template.id, selectedVersionId)
        : defaultConfig(template.category);
      formConfigText = JSON.stringify(config, null, 2);
      changeNotes = "";
      editorDirty = false;
      formOpen = true;
    } catch (error) {
      errorMessage = OnlineApi.authMessage(error, "general");
    } finally {
      loading = false;
      render();
    }
  }

  async function loadVersion(templateId, versionId) {
    if (editorDirty && !window.confirm("Muat versi ini? Perubahan yang belum disimpan akan diganti.")) {
      render();
      return;
    }
    loading = true;
    render();
    try {
      const config = await OnlineApi.getMasterTemplateVersion(templateId, versionId);
      selectedVersionId = versionId;
      formConfigText = JSON.stringify(config, null, 2);
      changeNotes = "";
      editorDirty = false;
      errorMessage = "";
    } catch (error) {
      errorMessage = OnlineApi.authMessage(error, "general");
    } finally {
      loading = false;
      render();
    }
  }

  function closeEditor() {
    formOpen = false;
    editingTemplate = null;
    formMetadata = null;
    formConfigText = "";
    changeNotes = "";
    versions = [];
    selectedVersionId = "";
    editorDirty = false;
    errorMessage = "";
    render();
  }

  async function saveEditor(event) {
    event.preventDefault();
    if (saving || loading) return;
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    const metadata = {
      code: data.code,
      name: data.name,
      category: data.category,
      description: data.description,
      complexity: data.complexity,
      thumbnail_url: data.thumbnail_url
    };
    let template = editingTemplate;
    let metadataSaved = false;
    saving = true;
    errorMessage = "";
    statusMessage = "";
    render();
    try {
      const config = JSON.parse(formConfigText);
      if (config.survey?.category !== metadata.category) {
        throw new Error("Kategori config survei harus sama dengan kategori metadata master.");
      }
      if (!window.SurveiRenderer || typeof window.SurveiRenderer.validate !== "function") {
        throw new Error("Validator Builder v2 tidak tersedia.");
      }
      window.SurveiRenderer.validate(config);

      template = await OnlineApi.saveMasterTemplateMetadata(metadata, template?.id);
      editingTemplate = template;
      metadataSaved = true;
      formMetadata = metadata;
      const version = await OnlineApi.saveMasterTemplateVersion(
        template.id,
        config,
        data.change_notes
      );
      selectedVersionId = version.id;
      statusMessage = `Versi ${version.version_number} berhasil disimpan sebagai versi baru.`;
      formOpen = false;
      await refresh({ preserveNotice: true });
    } catch (error) {
      const message = OnlineApi.authMessage(error, "general");
      errorMessage = metadataSaved
        ? `Metadata tersimpan, tetapi versi belum berhasil disimpan: ${message}`
        : message;
      if (template) editingTemplate = template;
    } finally {
      saving = false;
      render();
    }
  }

  async function duplicateTemplate(template) {
    loading = true;
    errorMessage = "";
    render();
    try {
      const history = await OnlineApi.listMasterTemplateVersionsForSuperAdmin(template.id);
      const sourceVersionId = template.current_version_id || history[0]?.id;
      if (!sourceVersionId) {
        throw new Error("Master belum memiliki versi yang dapat diduplikasi.");
      }
      const config = await OnlineApi.getMasterTemplateVersion(template.id, sourceVersionId);
      const suffix = Date.now().toString(36).toUpperCase();
      setNewEditor({
        ...template,
        code: `COPY-${template.code}-${suffix}`,
        name: `Salinan ${template.name}`
      }, config, template);
    } catch (error) {
      errorMessage = OnlineApi.authMessage(error, "general");
    } finally {
      loading = false;
      render();
    }
  }

  async function previewTemplate(template) {
    errorMessage = "";
    try {
      const history = await OnlineApi.listMasterTemplateVersionsForSuperAdmin(template.id);
      const versionId = template.current_version_id || history[0]?.id;
      if (!versionId) throw new Error("Master belum memiliki versi untuk dipreview.");
      const config = await OnlineApi.getMasterTemplateVersion(template.id, versionId);
      showPreview(config, template.name);
    } catch (error) {
      errorMessage = OnlineApi.authMessage(error, "general");
      render();
    }
  }

  async function archiveTemplate(template) {
    if (!window.confirm(`Arsipkan “${template.name}”? Data dan seluruh versinya tetap disimpan.`)) return;
    loading = true;
    errorMessage = "";
    statusMessage = "";
    render();
    try {
      await OnlineApi.archiveMasterTemplate(template.id);
      statusMessage = `Master “${template.name}” diarsipkan.`;
      await refresh({ preserveNotice: true });
    } catch (error) {
      errorMessage = OnlineApi.authMessage(error, "general");
    } finally {
      loading = false;
      render();
    }
  }

  async function publishSelectedVersion() {
    if (!editingTemplate || !selectedVersionId || editorDirty || saving) return;
    if (!window.confirm("Terbitkan versi terpilih? Versi ini akan tersedia di katalog pengguna.")) return;
    loading = true;
    errorMessage = "";
    statusMessage = "";
    render();
    try {
      await OnlineApi.publishMasterTemplate(editingTemplate.id, selectedVersionId);
      const version = versions.find(item => item.id === selectedVersionId);
      statusMessage = `Master diterbitkan menggunakan versi ${version?.version_number || ""}.`;
      formOpen = false;
      await refresh({ preserveNotice: true });
    } catch (error) {
      errorMessage = OnlineApi.authMessage(error, "general");
    } finally {
      loading = false;
      render();
    }
  }

  function renderEditor() {
    const form = node("form", "master-generator__form");
    const isEditing = Boolean(editingTemplate);
    const title = node("h2", "", isEditing ? `Edit Master · ${editingTemplate.name}` : "Tambah Master");
    const fields = node("div", "master-generator__form-grid");
    const metadata = formMetadata || {};
    fields.append(
      textField("Kode", "code", metadata.code, { required: true }),
      textField("Nama", "name", metadata.name, { required: true }),
      selectField("Kategori", "category", CATEGORIES, metadata.category),
      selectField("Kompleksitas", "complexity", COMPLEXITIES, metadata.complexity),
      textField("Deskripsi katalog", "description", metadata.description, { multiline: true }),
      textField("URL thumbnail", "thumbnail_url", metadata.thumbnail_url, { type: "url" })
    );
    if (loading || saving) {
      fields.querySelectorAll("input,textarea,select").forEach(field => {
        field.disabled = true;
      });
    }

    const versionTools = node("div", "master-generator__version-tools");
    if (isEditing && versions.length) {
      const versionLabel = node("label", "master-generator__field", "Versi config");
      const versionSelect = document.createElement("select");
      versionSelect.name = "version_id";
      versions.forEach(version => {
        const label = `Versi ${version.version_number}${version.id === editingTemplate.current_version_id ? " · aktif" : ""}`;
        const option = node("option", "", label);
        option.value = version.id;
        versionSelect.appendChild(option);
      });
      versionSelect.value = selectedVersionId;
      versionSelect.disabled = loading || saving;
      versionSelect.addEventListener("change", event => {
        void loadVersion(editingTemplate.id, event.target.value);
      });
      versionLabel.appendChild(versionSelect);
      versionTools.appendChild(versionLabel);
    } else if (isEditing) {
      versionTools.appendChild(node("p", "master-generator__help", "Master belum memiliki versi; simpan config untuk membuat versi pertama."));
    }

    const configField = textField(
      "Config Builder v2 (JSON)",
      "config",
      formConfigText,
      { multiline: true, rows: 22, required: true }
    );
    configField.classList.add("master-generator__config-field");
    const configInput = configField.querySelector("textarea");
    configInput.spellcheck = false;
    configInput.disabled = loading || saving;
    configInput.setAttribute("aria-describedby", "master-generator-config-help");
    const configHelp = node("p", "master-generator__help",
      "Config divalidasi dengan renderer Builder. Simpan akan membuat versi baru dan tidak menimpa versi sebelumnya.");
    configHelp.id = "master-generator-config-help";
    const notes = textField("Catatan versi", "change_notes", changeNotes, { multiline: true });
    notes.querySelector("textarea").disabled = loading || saving;
    const preview = makeButton("Preview config", "master-generator__button secondary", () => {
      try {
        const config = JSON.parse(formConfigText);
        window.SurveiRenderer.validate(config);
        showPreview(config, metadata.name || config.survey?.title || "Master");
      } catch (error) {
        errorMessage = `Config belum dapat dipreview: ${error.message}`;
        render();
      }
    }, loading || saving);

    const actions = node("div", "master-generator__actions");
    const save = node("button", "master-generator__button", saving ? "Menyimpan…" : "Simpan sebagai versi baru");
    save.type = "submit";
    save.disabled = loading || saving;
    const publish = makeButton(
      "Publish versi terpilih",
      "master-generator__button",
      () => void publishSelectedVersion(),
      loading || saving || !isEditing || !selectedVersionId || editorDirty
    );
    const cancel = makeButton("Batal", "master-generator__button secondary", closeEditor, loading || saving);
    actions.append(preview, save, publish, cancel);
    form.append(
      title,
      fields,
      versionTools,
      configField,
      configHelp,
      notes,
      actions
    );
    form.addEventListener("input", event => {
      if (event.target.name === "version_id") return;
      if (event.target.name === "config") formConfigText = event.target.value;
      else if (event.target.name === "change_notes") changeNotes = event.target.value;
      else if (formMetadata && event.target.name) formMetadata[event.target.name] = event.target.value;
      editorDirty = true;
      publish.disabled = true;
    });
    form.addEventListener("change", event => {
      if (formMetadata && event.target.name && event.target.name !== "version_id") {
        formMetadata[event.target.name] = event.target.value;
        editorDirty = true;
        publish.disabled = true;
        if (event.target.name === "category") {
          try {
            const config = JSON.parse(formConfigText);
            if (config.survey && typeof config.survey === "object") {
              config.survey.category = event.target.value;
              formConfigText = JSON.stringify(config, null, 2);
              form.querySelector('textarea[name="config"]').value = formConfigText;
            }
          } catch {
            // Keep invalid JSON visible for the editor to correct.
          }
        }
      }
    });
    form.addEventListener("submit", event => void saveEditor(event));
    return form;
  }

  function renderTemplateCard(template) {
    const card = node("article", "master-generator__card");
    const copy = node("div", "master-generator__card-copy");
    const title = node("h3", "", template.name);
    const code = node("code", "master-generator__code", template.code);
    const details = node("p", "master-generator__details",
      `${categoryLabel(template.category)} · ${complexityLabel(template.complexity)} · ${STATUSES[template.status] || template.status}`);
    details.dataset.status = template.status;
    const version = template.current_version_number == null
      ? "Belum ada versi aktif"
      : `Versi ${template.current_version_number} · ${template.question_count} pertanyaan`;
    copy.append(title, code, details, node("p", "master-generator__version-summary", version));
    if (template.description) copy.appendChild(node("p", "", template.description));

    const actions = node("div", "master-generator__card-actions");
    actions.append(
      makeButton("Edit", "master-generator__button secondary", () => void openEditor(template), loading),
      makeButton("Preview", "master-generator__button secondary", () => void previewTemplate(template), loading),
      makeButton("Duplikasi", "master-generator__button secondary", () => void duplicateTemplate(template), loading),
      makeButton(
        template.status === "published" ? "Kelola versi" : "Publish",
        "master-generator__button",
        () => {
          if (template.status === "published") void openEditor(template);
          else void openEditor(template).then(() => {
            if (formOpen) statusMessage = "Pilih versi yang disetujui, lalu gunakan Publish versi terpilih.";
            render();
          });
        },
        loading
      ),
      makeButton(
        template.status === "archived" ? "Diarsipkan" : "Arsipkan",
        "master-generator__button secondary",
        () => void archiveTemplate(template),
        loading || template.status === "archived"
      )
    );
    card.append(copy, actions);
    return card;
  }

  function render() {
    if (destroyed) return;
    closePreview();
    root.replaceChildren();
    const heading = node("header", "master-generator__heading");
    heading.append(
      node("p", "master-generator__eyebrow", "Control Center · Super Admin"),
      node("h1", "", "Master Kuesioner"),
      node("p", "", "Kelola metadata dan versi config Builder tanpa mengubah project pengguna.")
    );
    root.appendChild(heading);

    if (!OnlineApi.isConfigured()) {
      root.appendChild(node("p", "master-generator__notice is-error", "Layanan online belum tersedia. Periksa konfigurasi Supabase."));
      return;
    }
    if (loading && !templates.length && !formOpen) {
      root.appendChild(node("p", "master-generator__notice", "Memuat master dari Supabase…"));
      return;
    }
    if (!user || !isSuperAdmin) {
      const access = node("section", "master-generator__access");
      access.append(
        node("h2", "", user ? "Akses terbatas" : "Masuk untuk melanjutkan"),
        node("p", "", user
          ? "Pengelolaan master hanya tersedia bagi Super Admin."
          : "Masuk dengan akun Super Admin untuk mengelola master pusat.")
      );
      if (!user) {
        const link = node("a", "master-generator__button", "Masuk ke Akun Saya");
        link.href = "#/akun";
        access.appendChild(link);
      }
      root.appendChild(access);
      return;
    }

    if (errorMessage) {
      const error = node("p", "master-generator__notice is-error", errorMessage);
      error.setAttribute("role", "alert");
      root.appendChild(error);
    }
    if (statusMessage) {
      const status = node("p", "master-generator__notice", statusMessage);
      status.setAttribute("role", "status");
      root.appendChild(status);
    }

    const toolbar = node("div", "master-generator__toolbar");
    toolbar.append(
      makeButton("Tambah Master", "master-generator__button", () =>
        setNewEditor(null, defaultConfig("academic")), loading || saving),
      makeButton(loading ? "Memuat…" : "Muat ulang", "master-generator__button secondary",
        () => void refresh(), loading || saving)
    );
    root.appendChild(toolbar);
    if (formOpen) root.appendChild(renderEditor());

    const list = node("div", "master-generator__list");
    if (!templates.length) {
      list.appendChild(node("p", "master-generator__empty", "Belum ada master. Tambahkan master baru atau muat ulang katalog."));
    } else {
      templates.forEach(template => list.appendChild(renderTemplateCard(template)));
    }
    root.appendChild(list);
  }

  async function refresh(options) {
    const settings = options || {};
    loading = true;
    errorMessage = "";
    if (!settings.preserveNotice) statusMessage = "";
    render();
    try {
      if (!OnlineApi.isConfigured()) throw new Error("Layanan online belum tersedia. Periksa konfigurasi Supabase.");
      user = await OnlineApi.getUser();
      if (!user) {
        isSuperAdmin = false;
        templates = [];
        return;
      }
      isSuperAdmin = await OnlineApi.isSuperAdmin();
      templates = isSuperAdmin
        ? await OnlineApi.listMasterTemplatesWithVersionSummaryForSuperAdmin()
        : [];
    } catch (error) {
      isSuperAdmin = false;
      templates = [];
      errorMessage = OnlineApi.authMessage(error, "general");
    } finally {
      loading = false;
      render();
    }
  }

  await refresh();
  return {
    refresh,
    destroy() {
      destroyed = true;
      closePreview();
      root.replaceChildren();
    }
  };
}
