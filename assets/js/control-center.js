import { OnlineApi } from "./online-api.js";
import { mountBannerGallery } from "./banner-gallery.js";

const MODULES = [
  { id: "dashboard", label: "Dashboard", icon: "bi-grid-1x2" },
  { id: "visual-assets", label: "Aset Visual", icon: "bi-images" },
  { id: "questionnaires", label: "Master Kuesioner", icon: "bi-ui-checks-grid" },
  { id: "identity", label: "Identitas & Tampilan", icon: "bi-palette" },
  { id: "support", label: "Pusat Layanan", icon: "bi-headset" },
  { id: "seo", label: "SEO & Social Sharing", icon: "bi-share" },
  { id: "system", label: "Konfigurasi Sistem", icon: "bi-sliders" },
  { id: "activity", label: "Log Aktivitas", icon: "bi-clock-history" }
];

const VISUAL_ASSETS = [
  { id: "banners", label: "Banner Master", description: "Kelola banner bawaan aplikasi." },
  { id: "identity", label: "Logo dan identitas visual", description: "Logo, favicon, dan aset merek." },
  { id: "illustrations", label: "Ilustrasi", description: "Koleksi ilustrasi bawaan aplikasi." },
  { id: "supporting-images", label: "Gambar pendukung", description: "Aset gambar untuk halaman dan konten." }
];

const MODULE_DESCRIPTIONS = {
  dashboard: "Ringkasan kondisi konten dan layanan Survei App.",
  "visual-assets": "Kelola aset visual aplikasi dalam satu ruang.",
  questionnaires: "Kelola versi, preview, publikasi, dan arsip master kuesioner.",
  identity: "Identitas merek dan tampilan global aplikasi.",
  support: "Kanal bantuan dan materi layanan pengguna.",
  seo: "Metadata halaman dan tampilan berbagi.",
  system: "Preferensi dan perilaku sistem aplikasi.",
  activity: "Riwayat perubahan yang dilakukan pengelola."
};

const PLACEHOLDER_MODULES = {
  identity: [
    "Nama aplikasi",
    "Tagline",
    "Logo dan favicon",
    "Warna utama dan aksen",
    "Tipografi",
    "Tampilan global"
  ],
  support: [
    "WhatsApp",
    "Email dukungan",
    "FAQ",
    "Tutorial",
    "Informasi bantuan"
  ],
  seo: [
    "SEO title",
    "Meta description",
    "Default Open Graph image",
    "Favicon",
    "Metadata berbagi"
  ],
  system: [
    "Bahasa",
    "Zona waktu",
    "Batas upload",
    "Feature toggle",
    "Pengaturan publikasi",
    "Maintenance mode"
  ]
};

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function statusBadge(text, className) {
  return node("span", `cc-badge${className ? ` ${className}` : ""}`, text);
}

function makeButton(label, className, dataName) {
  const button = node("button", className || "cc-button", label);
  button.type = "button";
  if (dataName) button.setAttribute(`data-${dataName}`, "true");
  return button;
}

function makeSectionHeading(title, description) {
  const header = node("header", "cc-section-heading");
  header.append(node("h2", "", title), node("p", "", description));
  return header;
}

export async function mountControlCenter(root) {
  let allowed = false;
  let loading = false;
  let destroyed = false;
  let accessError = "";
  let user = null;
  let activeModule = "dashboard";
  let activeAsset = "banners";
  let mobileNavOpen = false;
  let bannerGalleryHandle = null;
  let generatorHandle = null;
  let summary = { templates: null, banners: null, errors: [] };
  let lastVerifiedAt = null;

  function disposeContent() {
    bannerGalleryHandle?.destroy();
    bannerGalleryHandle = null;
    generatorHandle?.destroy();
    generatorHandle = null;
  }

  function renderAccess() {
    disposeContent();
    root.replaceChildren();
    const header = node("header", "cc-access-header");
    const brand = node("div", "cc-brand");
    const logo = node("img", "cc-brand__logo");
    logo.src = "assets/images/logo.svg";
    logo.alt = "";
    logo.width = 46;
    logo.height = 46;
    brand.append(logo, node("span", "cc-brand__name", "Survei App Control Center"));
    header.appendChild(brand);

    const panel = node("section", "cc-access-panel");
    panel.setAttribute("role", accessError ? "alert" : "status");
    panel.append(
      node("span", "cc-access-panel__icon", ""),
      node("h1", "", loading ? "Memverifikasi akses" : accessError ? "Control Center belum tersedia" : "Akses terbatas"),
      node("p", "", loading
        ? "Memeriksa kewenangan Super Admin melalui layanan autentikasi."
        : accessError || "Halaman ini hanya tersedia untuk Super Admin yang berwenang.")
    );
    panel.querySelector(".cc-access-panel__icon").appendChild(
      node("i", `bi ${accessError ? "bi-shield-exclamation" : "bi-shield-lock"}`)
    );
    panel.querySelector(".cc-access-panel__icon").firstChild.setAttribute("aria-hidden", "true");
    if (accessError && !loading) {
      panel.appendChild(makeButton("Coba lagi", "cc-button", "cc-refresh"));
    } else if (!loading) {
      const link = node("a", "cc-button cc-button--secondary", "Buka Akun Saya");
      link.href = "#/akun";
      panel.appendChild(link);
    }
    root.append(header, panel);
  }

  function renderTopbar() {
    const header = node("header", "cc-topbar");
    const brand = node("div", "cc-brand");
    const logo = node("img", "cc-brand__logo");
    logo.src = "assets/images/logo.svg";
    logo.alt = "";
    logo.width = 46;
    logo.height = 46;
    const copy = node("div", "cc-brand__copy");
    copy.append(
      node("strong", "", "Survei App"),
      node("span", "", "Control Center")
    );
    brand.append(logo, copy);

    const profile = node("div", "cc-profile");
    profile.append(
      node("span", "cc-profile__avatar", (user?.email || "S").slice(0, 1).toUpperCase()),
      node("span", "cc-profile__copy", user?.email || "Super Admin"),
      statusBadge("Super Admin", "cc-badge--verified")
    );

    const menuToggle = makeButton(
      mobileNavOpen ? "Tutup menu" : "Buka menu",
      "cc-button cc-nav-toggle",
      "cc-nav-toggle"
    );
    menuToggle.setAttribute("aria-expanded", String(mobileNavOpen));
    menuToggle.setAttribute("aria-controls", "cc-navigation");
    header.append(brand, profile, menuToggle);
    return header;
  }

  function renderSidebar() {
    const sidebar = node("aside", `cc-sidebar${mobileNavOpen ? " is-open" : ""}`);
    sidebar.id = "cc-navigation";
    sidebar.setAttribute("aria-label", "Navigasi Control Center");
    sidebar.appendChild(node("p", "cc-sidebar__eyebrow", "PENGELOLAAN APLIKASI"));
    const nav = node("nav", "cc-module-nav");
    nav.setAttribute("aria-label", "Modul Control Center");
    MODULES.forEach(module => {
      const button = makeButton("", "cc-module-nav__item", "cc-module");
      button.dataset.ccModule = module.id;
      button.disabled = loading;
      button.setAttribute("aria-current", String(activeModule === module.id));
      const icon = node("i", `bi ${module.icon}`);
      icon.setAttribute("aria-hidden", "true");
      button.append(icon, node("span", "", module.label));
      nav.appendChild(button);
    });
    sidebar.appendChild(nav);
    const footer = node("div", "cc-sidebar__footer");
    footer.append(
      statusBadge("Area privat", "cc-badge--private"),
      node("p", "", "Perubahan di Control Center tidak mengubah survei pengguna yang telah dibuat.")
    );
    sidebar.appendChild(footer);
    return sidebar;
  }

  function renderModuleHeader(title, description) {
    const heading = node("div", "cc-module-heading");
    const copy = node("div", "");
    copy.append(node("h1", "", title), node("p", "", description));
    const reload = makeButton(loading ? "Memuat…" : "Muat ulang", "cc-button cc-button--secondary", "cc-refresh");
    reload.disabled = loading;
    heading.append(copy, reload);
    return heading;
  }

  function renderMetric(label, value, detail, icon, variant) {
    const card = node("article", `cc-metric${variant ? ` cc-metric--${variant}` : ""}`);
    const iconNode = node("span", "cc-metric__icon");
    iconNode.appendChild(node("i", `bi ${icon}`));
    iconNode.firstChild.setAttribute("aria-hidden", "true");
    const copy = node("div", "cc-metric__copy");
    copy.append(
      node("span", "cc-metric__label", label),
      node("strong", "cc-metric__value", value),
      node("span", "cc-metric__detail", detail)
    );
    card.append(iconNode, copy);
    return card;
  }

  function renderDashboard() {
    const content = node("div", "cc-dashboard");
    content.appendChild(renderModuleHeader("Dashboard", MODULE_DESCRIPTIONS.dashboard));
    if (summary.errors.length) {
      const notice = node("p", "cc-inline-notice is-error",
        `Sebagian ringkasan belum dapat dimuat: ${summary.errors.join(" ")}`);
      notice.setAttribute("role", "alert");
      content.appendChild(notice);
    }

    const templates = summary.templates;
    const banners = summary.banners;
    const published = templates ? templates.filter(template => template.status === "published").length : null;
    const drafts = templates ? templates.filter(template => template.status === "draft").length : null;
    const categoryCount = templates
      ? new Set(templates.map(template => template.category).filter(Boolean)).size
      : null;
    const metrics = node("div", "cc-metrics");
    metrics.append(
      renderMetric(
        "Template Master",
        templates ? String(templates.length) : "—",
        templates ? "Data dari katalog Master" : "Data belum tersedia",
        "bi-file-earmark-text"
      ),
      renderMetric(
        "Kategori",
        categoryCount === null ? "—" : String(categoryCount),
        categoryCount === null ? "Data belum tersedia" : "Kategori dengan Master tersimpan",
        "bi-collection"
      ),
      renderMetric(
        "Aset visual",
        banners ? String(banners.length) : "—",
        banners ? "Banner dari katalog aset" : "Data belum tersedia",
        "bi-images"
      ),
      renderMetric(
        "Publikasi Master",
        published === null ? "—" : `${published} terbit`,
        published === null ? "Data belum tersedia" : `${drafts} draft`,
        "bi-send-check",
        "publication"
      )
    );
    content.appendChild(metrics);

    const panels = node("div", "cc-dashboard-panels");
    const activity = node("section", "cc-panel");
    activity.append(
      node("div", "cc-panel__heading", "Aktivitas terbaru"),
      node("p", "cc-empty-state", "Log aktivitas belum terhubung. Belum ada riwayat yang dapat ditampilkan.")
    );
    const system = node("section", "cc-panel cc-panel--system");
    system.append(
      node("div", "cc-panel__heading", "Status sistem"),
      statusBadge("Akses Super Admin terverifikasi", "cc-badge--verified"),
      node("p", "cc-panel__description", lastVerifiedAt
        ? `Pemeriksaan akses server berhasil · ${lastVerifiedAt.toLocaleString("id-ID")}`
        : "Pemeriksaan akses server berhasil.")
    );
    panels.append(activity, system);
    content.appendChild(panels);
    return content;
  }

  function renderPlaceholder(title, description, items) {
    const content = node("div", "cc-module-content");
    content.appendChild(renderModuleHeader(title, description));
    const notice = node("section", "cc-placeholder-banner");
    notice.append(
      statusBadge("Belum aktif", "cc-badge--inactive"),
      node("p", "", "Ini kerangka antarmuka. Belum ada backend, data contoh, atau perubahan yang disimpan.")
    );
    content.appendChild(notice);
    const grid = node("div", "cc-setting-grid");
    items.forEach(item => {
      const card = node("article", "cc-setting-card");
      card.append(node("h3", "", item), statusBadge("Belum aktif", "cc-badge--inactive"));
      grid.appendChild(card);
    });
    content.appendChild(grid);
    return content;
  }

  function renderVisualAssets() {
    const content = node("div", "cc-module-content");
    content.appendChild(renderModuleHeader("Aset Visual", MODULE_DESCRIPTIONS["visual-assets"]));
    const tabs = node("div", "cc-asset-tabs");
    tabs.setAttribute("role", "tablist");
    tabs.setAttribute("aria-label", "Jenis aset visual");
    VISUAL_ASSETS.forEach(asset => {
      const button = makeButton(asset.label, "cc-asset-tabs__item", "cc-asset");
      button.dataset.ccAsset = asset.id;
      button.setAttribute("role", "tab");
      button.setAttribute("aria-selected", String(activeAsset === asset.id));
      tabs.appendChild(button);
    });
    content.appendChild(tabs);

    if (activeAsset === "banners") {
      content.appendChild(makeSectionHeading(
        "Banner Master",
        "Kelola koleksi banner bawaan. Perubahan metadata dan status memakai API yang sudah tersedia."
      ));
      if (summary.errors.some(message => message.startsWith("Banner:"))) {
        const notice = node("p", "cc-inline-notice is-error",
          summary.errors.find(message => message.startsWith("Banner:")));
        notice.setAttribute("role", "alert");
        content.append(notice, makeButton("Coba muat ulang", "cc-button cc-button--secondary", "cc-refresh"));
      } else if (!summary.banners) {
        const notice = node("p", "cc-inline-notice", loading ? "Memuat katalog banner…" : "Katalog banner belum dimuat.");
        notice.setAttribute("role", "status");
        content.appendChild(notice);
      } else {
        const galleryRoot = node("div", "master-admin__gallery");
        content.appendChild(galleryRoot);
        bannerGalleryHandle = mountBannerGallery(galleryRoot, {
          mode: "manage",
          banners: summary.banners.filter(banner => banner.source === "builtin")
            .map(banner => ({ ...banner, assetUrl: banner.image_url })),
          userBanners: summary.banners.filter(banner => banner.source === "user_upload")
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
    } else {
      const selected = VISUAL_ASSETS.find(asset => asset.id === activeAsset);
      const notice = node("section", "cc-placeholder-banner");
      notice.append(
        statusBadge("Belum aktif", "cc-badge--inactive"),
        node("p", "", `${selected.description} Pengelolaan belum memiliki backend dan belum menyimpan perubahan.`)
      );
      content.appendChild(notice);
    }
    return content;
  }

  function renderQuestionnaires() {
    const content = node("div", "cc-module-content");
    content.appendChild(renderModuleHeader("Master Kuesioner", MODULE_DESCRIPTIONS.questionnaires));
    const generatorRoot = node("div", "master-admin__generator");
    generatorRoot.dataset.masterGeneratorRoot = "true";
    content.appendChild(generatorRoot);
    return content;
  }

  function renderActivity() {
    const content = node("div", "cc-module-content");
    content.appendChild(renderModuleHeader("Log Aktivitas", MODULE_DESCRIPTIONS.activity));
    const panel = node("section", "cc-panel");
    panel.append(
      statusBadge("Backend belum aktif", "cc-badge--inactive"),
      node("p", "cc-empty-state", "Riwayat perubahan belum tersedia. Belum ada pengguna, jenis perubahan, atau waktu aktivitas yang dapat dibaca.")
    );
    const table = document.createElement("table");
    table.className = "cc-activity-table";
    const head = document.createElement("thead");
    const row = document.createElement("tr");
    ["Pengguna", "Jenis perubahan", "Waktu"].forEach(label => row.appendChild(node("th", "", label)));
    head.appendChild(row);
    table.append(head, document.createElement("tbody"));
    panel.appendChild(table);
    content.appendChild(panel);
    return content;
  }

  function renderModuleContent() {
    if (activeModule === "dashboard") return renderDashboard();
    if (activeModule === "visual-assets") return renderVisualAssets();
    if (activeModule === "questionnaires") return renderQuestionnaires();
    if (activeModule === "activity") return renderActivity();
    const module = MODULES.find(item => item.id === activeModule);
    return renderPlaceholder(module.label, MODULE_DESCRIPTIONS[activeModule], PLACEHOLDER_MODULES[activeModule] || []);
  }

  function mountExtensions() {
    if (activeModule !== "questionnaires") return;
    const generatorRoot = root.querySelector("[data-master-generator-root]");
    if (!generatorRoot) return;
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
        const notice = node("p", "cc-inline-notice is-error",
          `Pengelola metadata gagal dimuat: ${error.message}`);
        notice.setAttribute("role", "alert");
        generatorRoot.replaceChildren(notice);
      });
  }

  function render() {
    if (destroyed) return;
    if (!allowed) {
      renderAccess();
      return;
    }
    disposeContent();
    root.replaceChildren();
    const frame = node("div", "cc-frame");
    frame.appendChild(renderTopbar());
    const workspace = node("div", "cc-workspace");
    workspace.append(renderSidebar(), renderModuleContent());
    frame.appendChild(workspace);
    root.appendChild(frame);
    mountExtensions();
  }

  async function loadSummary() {
    summary = { templates: null, banners: null, errors: [] };
    const [templatesResult, bannersResult] = await Promise.allSettled([
      OnlineApi.listMasterTemplatesForSuperAdmin(),
      OnlineApi.listAllSurveyBannersForSuperAdmin()
    ]);
    if (templatesResult.status === "fulfilled") {
      summary.templates = templatesResult.value;
    } else {
      summary.errors.push(`Template: ${OnlineApi.authMessage(templatesResult.reason, "general")}`);
    }
    if (bannersResult.status === "fulfilled") {
      summary.banners = bannersResult.value;
    } else {
      summary.errors.push(`Banner: ${OnlineApi.authMessage(bannersResult.reason, "general")}`);
    }
  }

  async function refresh() {
    loading = true;
    allowed = false;
    accessError = "";
    render();
    try {
      if (!OnlineApi.isConfigured()) {
        throw new Error("Layanan online belum tersedia. Periksa konfigurasi Supabase.");
      }
      allowed = await OnlineApi.isSuperAdmin();
      if (!allowed) {
        user = null;
        summary = { templates: null, banners: null, errors: [] };
        return;
      }
      user = await OnlineApi.getUser();
      lastVerifiedAt = new Date();
      await loadSummary();
    } catch (error) {
      allowed = false;
      user = null;
      summary = { templates: null, banners: null, errors: [] };
      accessError = OnlineApi.authMessage(error, "general");
    } finally {
      loading = false;
      render();
    }
  }

  function handleClick(event) {
    const target = event.target;
    const moduleButton = target.closest("[data-cc-module]");
    if (moduleButton && root.contains(moduleButton) && !moduleButton.disabled) {
      activeModule = moduleButton.dataset.ccModule;
      mobileNavOpen = false;
      void refresh();
      return;
    }
    const assetButton = target.closest("[data-cc-asset]");
    if (assetButton && root.contains(assetButton)) {
      activeAsset = assetButton.dataset.ccAsset;
      render();
      return;
    }
    if (target.closest("[data-cc-nav-toggle]")) {
      mobileNavOpen = !mobileNavOpen;
      render();
      return;
    }
    if (target.closest("[data-cc-refresh]")) void refresh();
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
