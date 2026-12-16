export const BANNER_CATEGORIES = Object.freeze([
  Object.freeze({ id: "academic", name: "Akademik" }),
  Object.freeze({ id: "business", name: "Bisnis" }),
  Object.freeze({ id: "organization", name: "Organisasi" }),
  Object.freeze({ id: "tourism", name: "Pariwisata" }),
  Object.freeze({ id: "event", name: "Event" }),
  Object.freeze({ id: "universal", name: "Universal" })
]);

export const BUILT_IN_BANNERS = Object.freeze([]);

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function validateItems(items, defaultSource, ids) {
  return items.map(item => {
    const assetUrl = item?.assetUrl || item?.image_url;
    if (!item || typeof item !== "object"
      || typeof item.id !== "string" || !item.id
      || typeof item.name !== "string" || !item.name
      || typeof item.description !== "string"
      || typeof assetUrl !== "string" || !assetUrl
      || !BANNER_CATEGORIES.some(category => category.id === item.category)) {
      throw new TypeError("Data banner harus memiliki id, nama, kategori, deskripsi, dan URL aset yang valid.");
    }
    if (ids.has(item.id)) throw new TypeError(`ID banner duplikat: ${item.id}`);
    ids.add(item.id);
    return { ...item, assetUrl, source: item.source || defaultSource };
  });
}

function createEmptyState(message) {
  const empty = createElement("div", "banner-gallery__empty");
  empty.setAttribute("role", "status");
  empty.append(
    createElement("span", "banner-gallery__empty-icon", "+"),
    createElement("span", "", message)
  );
  return empty;
}

function createBannerCard(item, selectedId, categoryName, onDelete, manager) {
  const card = createElement("article", "banner-gallery__card");
  card.dataset.bannerId = item.id;
  card.classList.toggle("is-selected", item.id === selectedId);
  card.classList.toggle("is-inactive", manager.mode === "manage" && !item.is_active);

  const select = createElement("button", "banner-gallery__select");
  select.type = "button";
  select.dataset.bannerSelect = item.id;
  select.setAttribute("aria-pressed", String(item.id === selectedId));
  select.setAttribute("aria-label",
    `${manager.mode === "manage" ? "Pratinjau" : "Gunakan"} banner ${item.name}`);
  const image = createElement("img", "banner-gallery__thumbnail");
  image.src = item.assetUrl;
  image.alt = "";
  image.loading = "lazy";
  const details = createElement("span", "banner-gallery__card-details");
  const sourceLabel = item.source === "builtin" ? "Banner bawaan" :
    item.source === "draft" ? "Tersimpan di draft" :
      item.source === "current" ? "Sudah digunakan survei" : "Unggahan pengguna";
  details.append(
    createElement("strong", "", item.name),
    createElement("span", "", `${categoryName(item.category)} · ${sourceLabel}`),
    createElement("span", "banner-gallery__description", item.description)
  );
  if (manager.mode === "manage" && item.source === "builtin") {
    details.append(createElement("span", "banner-gallery__status",
      item.is_active ? "Aktif · tersedia bagi pengguna" : "Nonaktif · tidak tersedia bagi pengguna"));
  }
  select.append(image, details);
  card.append(select);

  if (manager.mode === "manage" && item.source === "builtin") {
    const actions = createElement("div", "banner-gallery__admin-actions");
    const edit = createElement("button", "banner-gallery__admin-button", "Edit metadata");
    edit.type = "button";
    edit.dataset.bannerEdit = item.id;
    edit.disabled = manager.busy || !manager.canUpdate;
    actions.append(edit);
    const toggle = createElement("button",
      `banner-gallery__admin-button${item.is_active ? " is-destructive" : ""}`,
      item.is_active ? "Nonaktifkan" : "Aktifkan");
    toggle.type = "button";
    toggle.dataset.bannerToggle = item.id;
    toggle.dataset.bannerNextActive = String(!item.is_active);
    toggle.disabled = manager.busy || !manager.canToggle;
    actions.append(toggle);
    card.append(actions);
    if (manager.editingId === item.id) {
      const form = createElement("div", "banner-gallery__edit-form");
      const nameLabel = createElement("label", "banner-gallery__upload-field", "Nama banner");
      const nameInput = createElement("input", "");
      nameInput.type = "text";
      nameInput.maxLength = 120;
      nameInput.value = manager.editingValues.name;
      nameInput.dataset.bannerEditName = "true";
      nameLabel.append(nameInput);

      const categoryLabel = createElement("label", "banner-gallery__upload-field", "Kategori");
      const categorySelect = createElement("select", "");
      categorySelect.dataset.bannerEditCategory = "true";
      BANNER_CATEGORIES.forEach(category => {
        const option = createElement("option", "", category.name);
        option.value = category.id;
        option.selected = manager.editingValues.category === category.id;
        categorySelect.append(option);
      });
      categoryLabel.append(categorySelect);

      const descriptionLabel = createElement("label", "banner-gallery__upload-field", "Deskripsi");
      const descriptionInput = createElement("input", "");
      descriptionInput.type = "text";
      descriptionInput.maxLength = 2000;
      descriptionInput.value = manager.editingValues.description;
      descriptionInput.dataset.bannerEditDescription = "true";
      descriptionLabel.append(descriptionInput);

      const save = createElement("button", "banner-gallery__admin-button", "Simpan perubahan");
      save.type = "button";
      save.dataset.bannerSaveEdit = item.id;
      save.disabled = manager.busy || !manager.canUpdate || !manager.editingValues.name.trim();
      const cancel = createElement("button", "banner-gallery__admin-button secondary", "Batal");
      cancel.type = "button";
      cancel.dataset.bannerCancelEdit = item.id;
      cancel.disabled = manager.busy;
      form.append(nameLabel, categoryLabel, descriptionLabel, save, cancel);
      card.append(form);
    }
  } else if (item.source === "user_upload" && typeof onDelete === "function") {
    const remove = createElement("button", "banner-gallery__delete", "Hapus");
    remove.type = "button";
    remove.dataset.bannerDelete = item.id;
    remove.setAttribute("aria-label", `Hapus banner ${item.name} dari galeri`);
    card.append(remove);
  }
  return card;
}

export function mountBannerGallery(root, options = {}) {
  if (!root || typeof root.replaceChildren !== "function") {
    throw new TypeError("Elemen galeri banner tidak valid.");
  }
  const onSelect = options.onSelect || (() => {});
  const onUpload = options.onUpload;
  const onDelete = options.onDelete;
  const mode = options.mode || "select";
  const onUpdate = options.onUpdate;
  const onToggleActive = options.onToggleActive;
  if (typeof onSelect !== "function") throw new TypeError("onSelect harus berupa fungsi.");
  if (onUpload != null && typeof onUpload !== "function") throw new TypeError("onUpload harus berupa fungsi.");
  if (onDelete != null && typeof onDelete !== "function") throw new TypeError("onDelete harus berupa fungsi.");
  if (!["select", "manage"].includes(mode)) throw new TypeError("Mode galeri banner tidak valid.");
  if (onUpdate != null && typeof onUpdate !== "function") throw new TypeError("onUpdate harus berupa fungsi.");
  if (onToggleActive != null && typeof onToggleActive !== "function") {
    throw new TypeError("onToggleActive harus berupa fungsi.");
  }

  let banners = [];
  let activeCategory = "all";
  let selectedId = options.selectedBannerId || "";
  let uploadState = { file: null, name: "", category: "universal", description: "", error: "", busy: false };
  let actionError = "";
  let editingId = "";
  let editingValues = { name: "", category: "universal", description: "" };
  let actionBusy = false;
  let destroyed = false;

  function setItems(nextOptions = {}) {
    const builtInBanners = nextOptions.banners || [];
    const userBanners = nextOptions.userBanners || [];
    if (!Array.isArray(builtInBanners) || !Array.isArray(userBanners)) {
      throw new TypeError("Katalog banner harus berupa array.");
    }
    const ids = new Set();
    banners = [
      ...validateItems(builtInBanners, "builtin", ids),
      ...validateItems(userBanners, "user_upload", ids)
    ];
    selectedId = nextOptions.selectedBannerId || selectedId || "";
    render();
  }

  function categoryName(id) {
    return BANNER_CATEGORIES.find(category => category.id === id)?.name || "";
  }

  function createUploadForm() {
    const section = createElement("section", "banner-gallery__source");
    section.append(createElement("h5", "", "Unggah banner master"));
    if (!onUpload) {
      section.append(createEmptyState("Unggah banner master memerlukan akses Super Admin."));
      return section;
    }

    const form = createElement("div", "banner-gallery__upload-form");
    const fileLabel = createElement("label", "banner-gallery__upload-field", "Pilih gambar (maks. 5 MB)");
    const fileInput = createElement("input", "");
    fileInput.type = "file";
    fileInput.accept = "image/jpeg,image/png,image/webp,image/gif";
    fileInput.dataset.bannerFile = "true";
    fileLabel.append(fileInput);
    form.append(fileLabel);
    if (uploadState.file) {
      form.append(createElement("small", "banner-gallery__file-name", uploadState.file.name));
    }

    const nameLabel = createElement("label", "banner-gallery__upload-field", "Nama banner");
    const nameInput = createElement("input", "");
    nameInput.type = "text";
    nameInput.maxLength = 120;
    nameInput.placeholder = "Contoh: Nuansa alam";
    nameInput.value = uploadState.name;
    nameInput.dataset.bannerName = "true";
    nameLabel.append(nameInput);
    form.append(nameLabel);

    const categoryLabel = createElement("label", "banner-gallery__upload-field", "Kategori");
    const categorySelect = createElement("select", "");
    categorySelect.dataset.bannerUploadCategory = "true";
    BANNER_CATEGORIES.forEach(category => {
      const option = createElement("option", "", category.name);
      option.value = category.id;
      option.selected = uploadState.category === category.id;
      categorySelect.append(option);
    });
    categoryLabel.append(categorySelect);
    form.append(categoryLabel);

    const descriptionLabel = createElement("label", "banner-gallery__upload-field", "Deskripsi (opsional)");
    const descriptionInput = createElement("input", "");
    descriptionInput.type = "text";
    descriptionInput.maxLength = 2000;
    descriptionInput.value = uploadState.description;
    descriptionInput.dataset.bannerDescription = "true";
    descriptionLabel.append(descriptionInput);
    form.append(descriptionLabel);

    if (uploadState.error) {
      const error = createElement("p", "banner-gallery__error", uploadState.error);
      error.setAttribute("role", "alert");
      form.append(error);
    }
    const uploadButton = createElement("button", "banner-gallery__upload-submit",
      uploadState.busy ? "Mengunggah…" : "Unggah banner master");
    uploadButton.type = "button";
    uploadButton.dataset.bannerUpload = "true";
    uploadButton.disabled = uploadState.busy || !uploadState.file || !uploadState.name.trim();
    form.append(uploadButton);
    section.append(form);
    return section;
  }

  function render() {
    if (destroyed) return;
    const wrapper = createElement("div", "banner-gallery");
    const header = createElement("div", "banner-gallery__heading");
    header.append(
      createElement("h4", "", mode === "manage" ? "Koleksi banner master" : "Galeri banner"),
      createElement("p", "", mode === "manage"
        ? "Kelola banner bawaan aplikasi. Banner nonaktif tidak akan muncul sebagai pilihan baru di Builder."
        : "Pilih banner master aktif atau banner yang sudah tersimpan pada draft ini.")
    );
    wrapper.append(header);

    const selected = banners.find(item => item.id === selectedId);
    const preview = createElement("section", "banner-gallery__selected");
    preview.setAttribute("aria-label", "Preview banner terpilih");
    const previewFrame = createElement("div", "banner-gallery__preview-frame");
    if (selected) {
      const image = createElement("img", "");
      image.src = selected.assetUrl;
      image.alt = `Preview ${selected.name}`;
      previewFrame.append(image);
    } else {
      previewFrame.append(createElement("span", "", "Belum ada banner terpilih"));
    }
    const previewDetails = createElement("div", "banner-gallery__preview-details");
    previewDetails.append(
      createElement("span", "banner-gallery__eyebrow", "Banner terpilih"),
      createElement("strong", "", selected ? selected.name : "Pilih banner yang tersedia"),
      createElement("small", "", selected ? selected.description : "Preview banner akan tampil di area ini.")
    );
    preview.append(previewFrame, previewDetails);
    wrapper.append(preview);

    if (actionError) {
      const error = createElement("p", "banner-gallery__error", actionError);
      error.setAttribute("role", "alert");
      wrapper.append(error);
    }

    const filters = createElement("div", "banner-gallery__filters");
    filters.setAttribute("role", "group");
    filters.setAttribute("aria-label", "Filter kategori banner");
    [{ id: "all", name: "Semua" }, ...BANNER_CATEGORIES].forEach(category => {
      const button = createElement("button", "banner-gallery__filter", category.name);
      button.type = "button";
      button.dataset.category = category.id;
      button.setAttribute("aria-pressed", String(category.id === activeCategory));
      filters.append(button);
    });
    wrapper.append(filters);

    const visible = banners.filter(item => activeCategory === "all" || item.category === activeCategory);
    const builtInSection = createElement("section", "banner-gallery__source");
    builtInSection.append(createElement("h5", "", "Banner bawaan aplikasi"));
    const builtInGrid = createElement("div", "banner-gallery__grid");
    const visibleBuiltIns = visible.filter(item => item.source === "builtin");
    if (visibleBuiltIns.length) {
      visibleBuiltIns.forEach(item => builtInGrid.append(createBannerCard(item, selectedId, categoryName, onDelete, {
        mode, editingId, editingValues, busy: actionBusy,
        canUpdate: typeof onUpdate === "function",
        canToggle: typeof onToggleActive === "function"
      })));
    } else {
      builtInGrid.append(createEmptyState(activeCategory === "all"
        ? "Katalog banner bawaan belum tersedia."
        : `Belum ada banner bawaan untuk kategori ${categoryName(activeCategory)}.`));
    }
    builtInSection.append(builtInGrid);
    wrapper.append(builtInSection);

    const userSection = createElement("section", "banner-gallery__source");
    userSection.append(createElement("h5", "", "Banner unggahan pengguna"));
    const userGrid = createElement("div", "banner-gallery__grid");
    const visibleUserBanners = visible.filter(item => item.source !== "builtin");
    if (visibleUserBanners.length) {
      visibleUserBanners.forEach(item => userGrid.append(createBannerCard(item, selectedId, categoryName, onDelete, {
        mode, editingId, editingValues, busy: actionBusy,
        canUpdate: typeof onUpdate === "function",
        canToggle: typeof onToggleActive === "function"
      })));
    } else {
      userGrid.append(createEmptyState(activeCategory === "all"
        ? "Belum ada banner unggahan pada draft atau akun ini."
        : `Belum ada banner unggahan untuk kategori ${categoryName(activeCategory)}.`));
    }
    userSection.append(userGrid);
    wrapper.append(userSection);
    if (mode === "manage") wrapper.append(createUploadForm());
    root.replaceChildren(wrapper);
  }

  function replaceBanner(updated) {
    const ids = new Set(banners.filter(item => item.id !== updated.id).map(item => item.id));
    const [validated] = validateItems([updated], updated.source, ids);
    banners = banners.map(item => item.id === validated.id ? validated : item);
  }

  async function saveBanner(id) {
    const banner = banners.find(item => item.id === id);
    if (!banner || banner.source !== "builtin" || !onUpdate || actionBusy) return;
    actionBusy = true;
    actionError = "";
    render();
    try {
      const updated = await onUpdate({ ...banner }, { ...editingValues });
      replaceBanner(updated);
      editingId = "";
      actionBusy = false;
      render();
    } catch (error) {
      actionBusy = false;
      actionError = error.message || "Metadata banner gagal diperbarui.";
      render();
    }
  }

  async function toggleBanner(id, active) {
    const banner = banners.find(item => item.id === id);
    if (!banner || banner.source !== "builtin" || !onToggleActive || actionBusy) return;
    actionBusy = true;
    actionError = "";
    render();
    try {
      const updated = await onToggleActive({ ...banner }, active);
      replaceBanner(updated);
      actionBusy = false;
      render();
    } catch (error) {
      actionBusy = false;
      actionError = error.message || "Status banner gagal diperbarui.";
      render();
    }
  }

  async function uploadSelectedFile() {
    if (!uploadState.file || uploadState.busy) return;
    uploadState.error = "";
    uploadState.busy = true;
    render();
    try {
      const row = await onUpload(uploadState.file, {
        name: uploadState.name,
        category: uploadState.category,
        description: uploadState.description
      });
      const ids = new Set(banners.map(item => item.id));
      const [uploaded] = validateItems([row], mode === "manage" ? "builtin" : "user_upload", ids);
      banners = [...banners, uploaded];
      selectedId = uploaded.id;
      uploadState = { file: null, name: "", category: uploadState.category, description: "", error: "", busy: false };
      actionError = "";
      render();
      onSelect({ ...uploaded });
    } catch (error) {
      uploadState.busy = false;
      uploadState.error = error.message || "Banner gagal diunggah.";
      render();
    }
  }

  async function deleteBanner(id) {
    const banner = banners.find(item => item.id === id);
    if (!banner || banner.source !== "user_upload" || !onDelete) return;
    actionError = "";
    render();
    try {
      await onDelete({ ...banner });
      banners = banners.filter(item => item.id !== id);
      if (selectedId === id) selectedId = "";
      render();
    } catch (error) {
      actionError = error.message || "Banner gagal dihapus.";
      render();
    }
  }

  function handleClick(event) {
    const filter = event.target.closest("[data-category]");
    if (filter && root.contains(filter)) {
      activeCategory = filter.dataset.category;
      render();
      return;
    }
    const edit = event.target.closest("[data-banner-edit]");
    if (edit && root.contains(edit)) {
      const banner = banners.find(item => item.id === edit.dataset.bannerEdit);
      if (!banner || banner.source !== "builtin") return;
      editingId = banner.id;
      editingValues = {
        name: banner.name,
        category: banner.category,
        description: banner.description
      };
      actionError = "";
      render();
      return;
    }
    const cancelEdit = event.target.closest("[data-banner-cancel-edit]");
    if (cancelEdit && root.contains(cancelEdit)) {
      editingId = "";
      actionError = "";
      render();
      return;
    }
    const saveEdit = event.target.closest("[data-banner-save-edit]");
    if (saveEdit && root.contains(saveEdit)) {
      void saveBanner(saveEdit.dataset.bannerSaveEdit);
      return;
    }
    const toggle = event.target.closest("[data-banner-toggle]");
    if (toggle && root.contains(toggle)) {
      const active = toggle.dataset.bannerNextActive === "true";
      const banner = banners.find(item => item.id === toggle.dataset.bannerToggle);
      if (!banner) return;
      if (!active && !window.confirm(
        `Nonaktifkan banner "${banner.name}"? Survei yang telah menggunakannya tetap dapat menampilkan banner.`
      )) return;
      void toggleBanner(banner.id, active);
      return;
    }
    const deleteButton = event.target.closest("[data-banner-delete]");
    if (deleteButton && root.contains(deleteButton)) {
      const banner = banners.find(item => item.id === deleteButton.dataset.bannerDelete);
      if (!banner || !window.confirm(`Hapus "${banner.name}" dari galeri? Survei yang telah menggunakannya tetap dapat menampilkan banner.`)) {
        return;
      }
      void deleteBanner(deleteButton.dataset.bannerDelete);
      return;
    }
    if (event.target.closest("[data-banner-upload]")) {
      void uploadSelectedFile();
      return;
    }
    const select = event.target.closest("[data-banner-select]");
    if (!select || !root.contains(select)) return;
    const banner = banners.find(item => item.id === select.dataset.bannerSelect);
    if (!banner) return;
    selectedId = banner.id;
    actionError = "";
    render();
    onSelect({ ...banner });
  }

  function handleChange(event) {
    const target = event.target;
    if (target.matches("[data-banner-file]")) {
      uploadState.file = target.files?.[0] || null;
      if (uploadState.file && !uploadState.name.trim()) {
        uploadState.name = uploadState.file.name.replace(/\.[^.]+$/, "").slice(0, 120);
      }
    } else if (target.matches("[data-banner-upload-category]")) {
      uploadState.category = target.value;
    } else if (target.matches("[data-banner-edit-category]")) {
      editingValues.category = target.value;
    }
    render();
  }

  function handleInput(event) {
    const target = event.target;
    if (target.matches("[data-banner-name]")) uploadState.name = target.value;
    if (target.matches("[data-banner-description]")) uploadState.description = target.value;
    if (target.matches("[data-banner-edit-name]")) editingValues.name = target.value;
    if (target.matches("[data-banner-edit-description]")) editingValues.description = target.value;
    const button = root.querySelector("[data-banner-upload]");
    if (button) button.disabled = uploadState.busy || !uploadState.file || !uploadState.name.trim();
    const saveButton = root.querySelector("[data-banner-save-edit]");
    if (saveButton) {
      saveButton.disabled = actionBusy || typeof onUpdate !== "function" || !editingValues.name.trim();
    }
  }

  root.addEventListener("click", handleClick);
  root.addEventListener("change", handleChange);
  root.addEventListener("input", handleInput);
  setItems({
    banners: options.banners || BUILT_IN_BANNERS,
    userBanners: options.userBanners || [],
    selectedBannerId: options.selectedBannerId || ""
  });
  return {
    setItems,
    destroy() {
      destroyed = true;
      root.removeEventListener("click", handleClick);
      root.removeEventListener("change", handleChange);
      root.removeEventListener("input", handleInput);
      root.replaceChildren();
    }
  };
}
