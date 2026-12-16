import { OnlineApi } from "./online-api.js";
import { mountBannerGallery } from "./banner-gallery.js";

const SECTIONS = [
  { id: "banners", label: "Banner Master", group: "Aset Visual", implemented: true },
  { id: "examples", label: "Master Contoh Kuesioner", group: "Kuesioner", implemented: true },
  { id: "visual-assets", label: "Gambar dan Aset Visual", group: "Aset Visual", implemented: false },
  { id: "templates", label: "Master Template Survei", group: "Master Survei", implemented: false },
  { id: "categories", label: "Master Kategori Survei", group: "Master Survei", implemented: false },
  { id: "question-patterns", label: "Pola dan Tipe Pertanyaan", group: "Master Survei", implemented: false },
  { id: "defaults", label: "Konfigurasi Bawaan Aplikasi", group: "Konfigurasi", implemented: false },
  { id: "other", label: "Konten Master Lainnya", group: "Lainnya", implemented: false }
];

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

export async function mountMasterAdmin(root) {
  let allowed = false;
  let loading = false;
  let errorMessage = "";
  let activeSection = "banners";
  let banners = [];
  let galleryHandle = null;
  let generatorHandle = null;
  let destroyed = false;

  function disposeContent() {
    galleryHandle?.destroy();
    galleryHandle = null;
    generatorHandle?.destroy();
    generatorHandle = null;
  }

  function renderAccess() {
    disposeContent();
    root.replaceChildren();
    const heading = node("header", "master-admin__heading");
    heading.append(
      node("p", "master-admin__eyebrow", "Area terlindungi · Super Admin"),
      node("h1", "", "Pengaturan Master Admin"),
      node("p", "", "Akses ini hanya diberikan kepada pemilik aplikasi yang telah diverifikasi.")
    );
    const panel = node("section", "master-admin__notice");
    panel.setAttribute("role", errorMessage ? "alert" : "status");
    panel.append(
      node("h2", "", errorMessage ? "Akses belum dapat diverifikasi" : "Akses terbatas"),
      node("p", "", errorMessage || "Akun ini tidak memiliki kewenangan Super Admin.")
    );
    if (errorMessage) {
      const retry = node("button", "master-admin__button secondary", "Coba lagi");
      retry.type = "button";
      retry.addEventListener("click", () => void refresh());
      panel.appendChild(retry);
    } else {
      const account = node("a", "master-admin__button secondary", "Buka Akun Saya");
      account.href = "#/akun";
      panel.appendChild(account);
    }
    root.append(heading, panel);
  }

  function renderMenu() {
    const nav = node("nav", "master-admin__nav");
    nav.setAttribute("aria-label", "Bagian Pengaturan Master Admin");
    const list = node("div", "master-admin__nav-list");
    SECTIONS.forEach(section => {
      const button = node("button", "master-admin__nav-item");
      button.type = "button";
      button.dataset.adminSection = section.id;
      button.disabled = loading || !section.implemented;
      button.setAttribute("aria-pressed", String(activeSection === section.id));
      if (section.group) button.appendChild(node("span", "master-admin__nav-group", section.group));
      button.appendChild(node("span", "master-admin__nav-label", section.label));
      if (!section.implemented) {
        button.appendChild(node("span", "master-admin__coming-soon", "Segera hadir"));
      }
      list.appendChild(button);
    });
    nav.appendChild(list);
    return nav;
  }

  function renderContent() {
    const content = node("section", "master-admin__content");
    const toolbar = node("div", "master-admin__section-heading");
    const active = SECTIONS.find(section => section.id === activeSection);
    const title = active?.label || "Pengaturan";
    toolbar.appendChild(node("h2", "", title));
    const reload = node("button", "master-admin__button secondary",
      loading ? "Memuat…" : "Muat ulang");
    reload.type = "button";
    reload.disabled = loading || activeSection !== "banners";
    reload.addEventListener("click", () => void refresh());
    toolbar.appendChild(reload);
    content.appendChild(toolbar);

    if (errorMessage) {
      const error = node("p", "master-admin__notice is-error", errorMessage);
      error.setAttribute("role", "alert");
      content.appendChild(error);
    }

    if (activeSection === "banners") {
      if (loading) {
        const status = node("p", "master-admin__notice", "Memuat koleksi banner…");
        status.setAttribute("role", "status");
        content.appendChild(status);
      } else {
        const galleryRoot = node("div", "master-admin__gallery");
        content.appendChild(galleryRoot);
        galleryHandle = mountBannerGallery(galleryRoot, {
          mode: "manage",
          banners: banners.filter(banner => banner.source === "builtin")
            .map(banner => ({ ...banner, assetUrl: banner.image_url })),
          userBanners: banners.filter(banner => banner.source === "user_upload")
            .map(banner => ({ ...banner, assetUrl: banner.image_url })),
          onUpload: (file, metadata) => OnlineApi.uploadSurveyBanner(file, {
            ...metadata,
            source: "builtin"
          }),
          onUpdate: (banner, metadata) => OnlineApi.updateSurveyBanner(banner.id, metadata),
          onToggleActive: (banner, activeState) =>
            OnlineApi.setSurveyBannerActive(banner.id, activeState)
        });
      }
    } else if (activeSection === "examples") {
      const generatorRoot = node("div", "master-admin__generator");
      content.appendChild(generatorRoot);
      void import("./master-generator.js")
        .then(module => module.mountMasterGenerator(generatorRoot))
        .then(handle => {
          if (destroyed || !root.contains(generatorRoot)) {
            handle.destroy();
            return;
          }
          generatorHandle = handle;
        })
        .catch(error => {
          if (!root.contains(generatorRoot)) return;
          const notice = node("p", "master-admin__notice is-error",
            `Master contoh kuesioner gagal dimuat: ${error.message}`);
          notice.setAttribute("role", "alert");
          generatorRoot.replaceChildren(notice);
        });
    } else {
      const placeholder = node("div", "master-admin__placeholder");
      placeholder.append(
        node("h3", "", "Bagian ini belum tersedia"),
        node("p", "", "Struktur menu disiapkan untuk pengembangan berikutnya. Belum ada data atau aksi yang dapat diubah di sini.")
      );
      content.appendChild(placeholder);
    }
    return content;
  }

  function render() {
    if (destroyed) return;
    if (!allowed) {
      renderAccess();
      return;
    }
    disposeContent();
    root.replaceChildren();
    const heading = node("header", "master-admin__heading");
    heading.append(
      node("p", "master-admin__eyebrow", "Area khusus Super Admin"),
      node("h1", "", "Pengaturan Master Admin"),
      node("p", "", "Kelola konten bawaan aplikasi. Perubahan di sini tidak mengubah survei pengguna yang sudah dibuat atau diterbitkan.")
    );
    const layout = node("div", "master-admin__layout");
    layout.append(renderMenu(), renderContent());
    root.append(heading, layout);
  }

  async function refresh() {
    loading = true;
    errorMessage = "";
    render();
    try {
      if (!OnlineApi.isConfigured()) {
        throw new Error("Layanan online belum tersedia. Periksa konfigurasi Supabase.");
      }
      allowed = await OnlineApi.isSuperAdmin();
      if (!allowed) {
        banners = [];
        return;
      }
      if (activeSection === "banners") {
        try {
          banners = await OnlineApi.listAllSurveyBannersForSuperAdmin();
        } catch (error) {
          banners = [];
          errorMessage = OnlineApi.authMessage(error, "general");
        }
      }
    } catch (error) {
      allowed = false;
      banners = [];
      errorMessage = OnlineApi.authMessage(error, "general");
    } finally {
      loading = false;
      render();
    }
  }

  function handleClick(event) {
    const button = event.target.closest("[data-admin-section]");
    if (!button || !root.contains(button) || button.disabled) return;
    activeSection = button.dataset.adminSection;
    errorMessage = "";
    void refresh();
  }

  root.addEventListener("click", handleClick);
  await refresh();
  return {
    refresh,
    destroy() {
      destroyed = true;
      disposeContent();
      root.removeEventListener("click", handleClick);
      root.replaceChildren();
    }
  };
}
