/* Survei App: navigasi, drawer, dan render data contoh (JavaScript vanilla). */
(function () {
  "use strict";

  const config = window.SURVEI_CONFIG;
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => document.querySelectorAll(selector);

  const shell = $("#app-shell");
  const layer = $("#drawer-layer");
  const drawer = $("#drawer");
  const openButton = $("#menu-open");
  const guidePage = $("#guide-page");
  const guide = window.SURVEI_GUIDE;
  const createPage = $("#create-page");
  const createFlow = window.SURVEI_CREATE;

  /* ---------- Util ---------- */
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function icon(name, className) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    const use = document.createElementNS(ns, "use");
    svg.setAttribute("class", "icon " + (className || ""));
    svg.setAttribute("aria-hidden", "true");
    use.setAttribute("href", "#i-" + name);
    svg.appendChild(use);
    return svg;
  }

  /* ---------- Burger menu (4 menu) ---------- */
  function renderMenu() {
    const list = el("ul");
    config.drawer.forEach((entry) => {
      const link = el("a", "menu-link");
      link.href = "#/" + entry.route;
      link.dataset.route = entry.route;
      if (entry.modal) {
        link.addEventListener("click", (event) => {
          event.preventDefault();
          setDrawer(false);
          showInfoModal(entry.route);
        });
      }
      const main = el("span", "menu-link__main");
      main.append(icon(entry.icon), el("span", "", entry.label));
      link.appendChild(main);
      if (entry.soon) link.appendChild(el("span", "badge badge--soon", "Segera Hadir"));
      const item = el("li");
      item.appendChild(link);
      list.appendChild(item);
    });
    $("#drawer-menu").appendChild(list);
  }

  /* ---------- Data contoh ---------- */
  function projectCard(project) {
    const card = el("a", "project");
    card.href = "#/ruang-proyek";

    const avatar = el("span", "project__avatar");
    avatar.appendChild(icon("graduation-cap", "icon--lg"));

    const head = el("span", "project__head");
    head.append(el("span", "project__name", project.name), el("span", "badge badge--active", project.status));

    const bar = el("progress", "project__bar");
    bar.max = 100;
    bar.value = project.progress;
    bar.setAttribute("aria-label", "Progres " + project.name);
    const progress = el("span", "project__progress");
    progress.append(bar, el("span", "project__percent", project.progress + "%"));

    const body = el("span", "project__body");
    body.append(head, el("span", "project__meta", project.type + " • Data contoh"), progress);
    card.append(avatar, body);
    return card;
  }

  function renderProjects() {
    $$("[data-project-list]").forEach((container) => {
      const limit = Number(container.dataset.projectList) || config.sampleProjects.length;
      const projects = config.sampleProjects.slice(0, limit);
      if (!projects.length) {
        container.appendChild(el("p", "note", "Belum ada proyek."));
        return;
      }
      projects.forEach((project) => container.appendChild(projectCard(project)));
    });
  }

  function renderSummary() {
    const projects = config.sampleProjects;
    const active = projects.filter((p) => p.status === "Aktif").length;
    const answers = projects.reduce((sum, p) => sum + (p.responses || 0), 0);
    const target = projects.reduce((sum, p) => sum + (p.target || 0), 0);
    const stats = [
      [String(active), "Proyek aktif"],
      [String(answers), "Jawaban terkumpul"],
      [String(target), "Target responden"]
    ];
    const list = $("#home-stats");
    stats.forEach(([value, label]) => {
      const item = el("li");
      item.append(el("span", "stats__value", value), el("span", "stats__label", label));
      list.appendChild(item);
    });

    const feed = $("#home-activity");
    if (!config.sampleActivity.length) {
      feed.appendChild(el("li", "note", "Belum ada aktivitas."));
      return;
    }
    config.sampleActivity.forEach((entry) => {
      const dot = el("span", "activity__dot");
      dot.appendChild(icon("clock", "icon--sm"));
      const body = el("span", "activity__body");
      body.append(el("span", "activity__text", entry.text), el("span", "activity__meta", entry.detail + " • Data contoh"));
      const item = el("li");
      item.append(dot, body);
      feed.appendChild(item);
    });
  }

  /* ---------- WhatsApp ---------- */
  function setupWhatsApp() {
    
    const url = whatsappUrl();
    $$("[data-whatsapp]").forEach((link) => { link.href = url; });
  }

  /* ---------- Drawer ---------- */
  function setDrawer(open) {
    if (layer.classList.contains("is-open") === open) return;
    layer.classList.toggle("is-open", open);
    document.body.classList.toggle("no-scroll", open);
    openButton.setAttribute("aria-expanded", String(open));
    drawer.inert = !open;
    shell.inert = open; // fokus keyboard tetap di dalam drawer
    (open ? $("#menu-close") : openButton).focus({ preventScroll: true });
  }

  function setupDrawer() {
    openButton.addEventListener("click", () => setDrawer(true));
    $$("[data-drawer-close]").forEach((node) => node.addEventListener("click", () => setDrawer(false)));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setDrawer(false);
    });
    // Termasuk saat memilih halaman yang sedang terbuka
    drawer.addEventListener("click", (event) => {
      if (event.target.closest("a[data-route]")) setDrawer(false);
    });
  }

  /* ---------- Router berbasis hash ---------- */
  function findPage(route) {
    if (config.pages[route]) return config.pages[route];
    for (const group of config.legacyMenu) {
      const match = group.items.find((item) => item[0] === route);
      if (match) return { title: match[1], desc: "Menu " + group.title + "." };
    }
    return null;
  }

  function setActive(route) {
    $$("[data-nav]").forEach((link) => {
      if (link.dataset.nav === route) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    $$("[data-route]").forEach((link) => {
      if (link.dataset.route === route) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  /* ---------- Mode Fokus & tombol kembali ---------- */
  // Riwayat dalam aplikasi: indeks disimpan di history.state agar tombol kembali tahu
  // apakah ada halaman sebelumnya di aplikasi ini (0 = halaman dibuka langsung).
  let navIndex = 0;

  function syncHistory(isInitial) {
    const state = history.state;
    if (state && Number.isInteger(state.survei)) {
      navIndex = state.survei; // kembali/maju: indeks entri itu sudah tersimpan
      return;
    }
    navIndex = isInitial ? 0 : navIndex + 1; // entri baru dari tautan
    history.replaceState({ survei: navIndex }, "");
  }

  function goBack() {
    if (navIndex > 0) {
      history.back();
      return;
    }
    // Dibuka langsung: ganti entri ini dengan Beranda (tanpa menumpuk riwayat)
    history.replaceState({ survei: 0 }, "", "#/beranda");
    navIndex = 0;
    render(true);
  }

  function setFocusMode(focus, title) {
    shell.classList.toggle("is-focus", focus);
    $("#app-header").classList.toggle("header--focus", focus);
    $("#header-brand").hidden = focus;
    $("#header-back").hidden = !focus;
    $("#header-title").hidden = !focus;
    $("#header-title").textContent = focus ? title : "";
    $("#menu-open-icon use").setAttribute("href", focus ? "#i-ellipsis" : "#i-menu");
    // Judul halaman tetap ada untuk pembaca layar; tampilan visual memakai judul header
    $("#page-title").classList.toggle("sr-only", focus);
  }

  function render(moveFocus) {
    const route = location.hash.replace(/^#\/?/, "") || "beranda";
    const isHome = route === "beranda";
    const page = isHome ? null : findPage(route) ||
      { title: "Halaman tidak ditemukan", desc: "Alamat yang dibuka tidak tersedia.", missing: true };
    const focus = !config.mainRoutes.includes(route); // rute utama = navbar tampil
    const isGuide = route === "panduan-edukasi";
    const isCreate = route === "buat";

    setDrawer(false);
    $("#view-home").hidden = !isHome;
    $("#view-page").hidden = isHome;
    guidePage.hidden = !isGuide;
    createPage.hidden = !isCreate;
    $("#view-page").classList.toggle("page--guide", isGuide);
    $("#view-page").classList.toggle("page--create", isCreate);
    $("#page-title").hidden = isGuide || isCreate;
    $("#page-desc").hidden = isGuide || isCreate;
    setFocusMode(focus, page ? page.title : "");

    if (page) {
      $("#page-title").textContent = page.title;
      $("#page-desc").textContent = page.desc;
      $("#page-projects").hidden = route !== "proyek";
      $("#page-soon").hidden = route === "proyek" || isGuide || isCreate || Boolean(page.missing);
    }

    $("#page-missing").hidden = !(page && page.missing);

    document.title = page ? page.title + " — " + config.appName : config.appName + " — Dari Ide, Jadi Temuan.";
    setActive(route);
    window.scrollTo(0, 0);
    if (moveFocus) (isGuide ? guide.focusTarget() : isCreate ? createFlow.focusTarget() : page ? $("#page-title") : $("#konten")).focus({ preventScroll: true });
  }

    function whatsappUrl() {
    const { number, message } = config.whatsapp;
    return "https://wa.me/" + number + "?text=" + encodeURIComponent(message);
  }

  const infoModals = {
    pengaturan: {
      title: "Pengaturan",
      headline: "Atur pengalaman surveimu.",
      description: "Kelola preferensi dan informasi akun dalam satu tempat.",
      status: "Pengaturan belum tersedia sepenuhnya.",
      ctaLabel: "Baca Panduan & Edukasi",
      ctaRoute: "panduan-edukasi"
    },
    bantuan: {
      title: "Pusat Bantuan",
      headline: "Butuh bantuan menggunakan Survei App?",
      description: "Temukan panduan dan bantuan untuk menggunakan fitur Survei App.",
      ctaLabel: "Hubungi via WhatsApp",
      whatsapp: true
    },
    tentang: {
      title: "Tentang Survei App",
      headline: "Dari Ide, Jadi Temuan.",
      description: "Survei App membantu kamu menyusun survei, mengumpulkan jawaban, mengolah data, dan menyajikan hasil dalam satu tempat.",
      ctaLabel: "Baca Panduan & Edukasi",
      ctaRoute: "panduan-edukasi"
    }
  };

  function showInfoModal(route) {
    const content = infoModals[route];
    if (!content) throw new Error("Missing drawer modal content for route: " + route);

    const dialog = $("#info-modal");
    $("#info-modal-title").textContent = content.title;
    $("#info-modal-headline").textContent = content.headline;
    $("#info-modal-description").textContent = content.description;
    const status = $("#info-modal-status");
    status.textContent = content.status || "";
    status.hidden = !content.status;

    const cta = $("#info-modal-cta");
    cta.textContent = content.ctaLabel;
    cta.removeAttribute("target");
    cta.removeAttribute("rel");
    delete cta.dataset.modalRoute;
    if (content.whatsapp) {
      cta.href = whatsappUrl();
      cta.target = "_blank";
      cta.rel = "noopener noreferrer";
    } else {
      cta.href = "#/" + content.ctaRoute;
      cta.dataset.modalRoute = content.ctaRoute;
    }

    dialog.showModal();
    document.body.classList.add("no-scroll");
    $("#info-modal-x").focus({ preventScroll: true });
  }

  function closeInfoModal() {
    const dialog = $("#info-modal");
    if (dialog.open) dialog.close();
  }

  function setupInfoModal() {
    const dialog = $("#info-modal");
    $("#info-modal-x").addEventListener("click", closeInfoModal);
    $("#info-modal-dismiss").addEventListener("click", closeInfoModal);
    dialog.addEventListener("close", () => {
      document.body.classList.remove("no-scroll");
      openButton.focus({ preventScroll: true });
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) {
        closeInfoModal();
        return;
      }
      const routeLink = event.target.closest("[data-modal-route]");
      if (!routeLink) return;
      event.preventDefault();
      const nextRoute = routeLink.dataset.modalRoute;
      closeInfoModal();
      location.hash = "#/" + nextRoute;
    });
  }

  /* ---------- Mulai ---------- */
  guide.mount(guidePage);
  createFlow.mount(createPage);
  renderMenu();
  renderProjects();
  renderSummary();
  setupWhatsApp();
  setupDrawer();
  setupInfoModal();
  // Tautan "lewati" tidak boleh mengubah rute
  $("[data-skip]").addEventListener("click", (event) => {
    event.preventDefault();
    $("#konten").focus();
  });
  $("#header-back").addEventListener("click", goBack);
  window.addEventListener("hashchange", () => {
    syncHistory(false);
    render(true);
  });
  syncHistory(true);
  render(false);
  document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && $("#info-modal").open) {
                event.preventDefault();
                closeInfoModal();
        }
  });
  
  })();
