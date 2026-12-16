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
  const item = document.createElement(tag);
  if (className) item.className = className;
  if (text !== undefined) item.textContent = text;
  return item;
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

function textField(labelText, name, value, options) {
  const settings = options || {};
  const label = node("label", "master-generator__field", labelText);
  const input = document.createElement(settings.multiline ? "textarea" : "input");
  input.name = name;
  input.value = value || "";
  input.required = Boolean(settings.required);
  if (settings.type) input.type = settings.type;
  if (settings.multiline) input.rows = 4;
  label.appendChild(input);
  return label;
}

export async function mountMasterGenerator(root) {
  let user = null;
  let isSuperAdmin = false;
  let templates = [];
  let loading = false;
  let errorMessage = "";
  let statusMessage = "";
  let formOpen = false;
  let editingTemplate = null;

  function showNotice(text, isError) {
    const notice = node("p", `master-generator__notice${isError ? " is-error" : ""}`, text);
    notice.setAttribute("role", isError ? "alert" : "status");
    root.appendChild(notice);
  }

  function makeMetadataForm() {
    const initial = editingTemplate || {};
    const form = node("form", "master-generator__form");
    const title = node("h2", "", editingTemplate ? "Edit metadata master" : "Buat master baru");
    const fields = node("div", "master-generator__form-grid");
    const code = textField("Kode", "code", initial.code, { required: true });
    const name = textField("Nama", "name", initial.name, { required: true });
    const category = selectField("Kategori", "category", CATEGORIES, initial.category);
    const description = textField("Deskripsi", "description", initial.description, { multiline: true });
    const complexity = selectField("Kompleksitas", "complexity", COMPLEXITIES, initial.complexity);
    const thumbnail = textField("URL thumbnail", "thumbnail_url", initial.thumbnail_url, { type: "url" });
    fields.append(code, name, category, complexity, description, thumbnail);
    const note = node("p", "master-generator__help",
      "Master baru disimpan sebagai Draft. Form ini hanya menyimpan metadata; belum membuat atau menerbitkan versi pertanyaan.");
    const error = node("p", "master-generator__notice is-error");
    error.setAttribute("role", "alert");
    error.hidden = true;
    const actions = node("div", "master-generator__actions");
    const save = node("button", "master-generator__button", "Simpan metadata");
    save.type = "submit";
    const cancel = node("button", "master-generator__button secondary", "Batal");
    cancel.type = "button";
    cancel.addEventListener("click", () => {
      formOpen = false;
      editingTemplate = null;
      render();
    });
    actions.append(save, cancel);
    form.append(title, fields, note, error, actions);
    form.addEventListener("submit", async event => {
      event.preventDefault();
      save.disabled = true;
      save.textContent = "Menyimpan…";
      error.hidden = true;
      const metadata = Object.fromEntries(new FormData(form).entries());
      try {
        const wasEditing = Boolean(editingTemplate);
        await OnlineApi.saveMasterTemplateMetadata(metadata, editingTemplate?.id);
        errorMessage = "";
        formOpen = false;
        editingTemplate = null;
        await refresh();
        statusMessage = wasEditing ? "Metadata master berhasil diperbarui." : "Master berhasil dibuat sebagai Draft.";
        render();
      } catch (requestError) {
        error.textContent = requestError.status === 409
          ? "Kode master sudah digunakan. Pilih kode yang berbeda."
          : OnlineApi.authMessage(requestError, "general");
        error.hidden = false;
        save.disabled = false;
        save.textContent = "Simpan metadata";
      }
    });
    return form;
  }

  function renderTemplateCard(template) {
    const card = node("article", "master-generator__card");
    const copy = node("div", "master-generator__card-copy");
    const title = node("h3", "", template.name);
    const code = node("code", "master-generator__code", template.code);
    const description = node("p", "", template.description || "Belum ada deskripsi.");
    const details = node("p", "master-generator__details",
      `${COMPLEXITIES.find(([value]) => value === template.complexity)?.[1] || template.complexity} · ${STATUSES[template.status] || template.status}`);
    details.dataset.status = template.status;
    copy.append(title, code, description, details);
    const actions = node("div", "master-generator__actions");
    const edit = node("button", "master-generator__button secondary", "Edit metadata");
    edit.type = "button";
    edit.addEventListener("click", () => {
      editingTemplate = template;
      formOpen = true;
      errorMessage = "";
      render();
    });
    actions.appendChild(edit);
    card.append(copy, actions);
    return card;
  }

  function render() {
    root.replaceChildren();
    const heading = node("header", "master-generator__heading");
    heading.append(
      node("p", "master-generator__eyebrow", "Khusus pengelola"),
      node("h1", "", "Master Contoh Kuesioner"),
      node("p", "", "Kelola metadata master survei akademik, bisnis, dan organisasi.")
    );
    root.appendChild(heading);

    if (!OnlineApi.isConfigured()) {
      showNotice("Layanan online belum tersedia. Periksa konfigurasi Supabase.", true);
      return;
    }
    if (loading) {
      showNotice("Memeriksa akses master admin…", false);
      return;
    }
    if (errorMessage) {
      showNotice(errorMessage, true);
      const retry = node("button", "master-generator__button secondary", "Coba lagi");
      retry.type = "button";
      retry.addEventListener("click", () => void refresh());
      root.appendChild(retry);
      return;
    }
    if (!user) {
      const card = node("section", "master-generator__access");
      card.append(
        node("h2", "", "Masuk untuk melanjutkan"),
        node("p", "", "Pengelolaan master hanya tersedia bagi Super Admin pemilik aplikasi.")
      );
      const link = node("a", "master-generator__button", "Masuk ke Akun Saya");
      link.href = "#/akun";
      card.appendChild(link);
      root.appendChild(card);
      return;
    }
    if (!isSuperAdmin) {
      const card = node("section", "master-generator__access");
      card.append(
        node("h2", "", "Akses terbatas"),
        node("p", "", "Akun ini tidak memiliki kewenangan Super Admin.")
      );
      root.appendChild(card);
      return;
    }

    const toolbar = node("div", "master-generator__toolbar");
    const create = node("button", "master-generator__button", "Buat Master");
    create.type = "button";
    create.disabled = loading;
    create.addEventListener("click", () => {
      editingTemplate = null;
      formOpen = true;
      errorMessage = "";
      render();
    });
    const reload = node("button", "master-generator__button secondary", loading ? "Memuat…" : "Muat ulang");
    reload.type = "button";
    reload.disabled = loading;
    reload.addEventListener("click", () => void refresh());
    toolbar.append(create, reload);
    root.appendChild(toolbar);

    if (statusMessage) showNotice(statusMessage, false);
    if (formOpen) root.appendChild(makeMetadataForm());

    CATEGORIES.forEach(([category, label]) => {
      const section = node("section", "master-generator__category");
      section.appendChild(node("h2", "", label));
      const matching = templates.filter(template => template.category === category);
      if (!matching.length) {
        section.appendChild(node("p", "master-generator__empty", "Belum ada master dalam kategori ini."));
      } else {
        const list = node("div", "master-generator__list");
        matching.forEach(template => list.appendChild(renderTemplateCard(template)));
        section.appendChild(list);
      }
      root.appendChild(section);
    });
  }

  async function refresh() {
    loading = true;
    errorMessage = "";
    statusMessage = "";
    render();
    try {
      if (!OnlineApi.isConfigured()) return;
      user = await OnlineApi.getUser();
      if (!user) {
        isSuperAdmin = false;
        templates = [];
        return;
      }
      isSuperAdmin = await OnlineApi.isSuperAdmin();
      templates = isSuperAdmin ? await OnlineApi.listMasterTemplatesForSuperAdmin() : [];
    } catch (error) {
      user = user || null;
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
      root.replaceChildren();
    }
  };
}
