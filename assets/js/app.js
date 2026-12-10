/* Survei App: navigasi, menu samping, dan modal (JavaScript vanilla). */
(function () {
  "use strict";

  const config = window.SURVEI_CONFIG;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);
  const shell = $("#app-shell");
  const layer = $("#drawer-layer");
  const drawer = $("#drawer");
  const openButton = $("#menu-open");
  const modal = $("#info-modal");
  const guidePage = $("#guide-page");
  const createPage = $("#create-page");
  const waUrl = "https://wa.me/" + config.whatsapp.number + "?text=" + encodeURIComponent(config.whatsapp.message);

  function setDrawer(open) {
    if (layer.classList.contains("is-open") === open) return;
    layer.classList.toggle("is-open", open);
    document.body.classList.toggle("no-scroll", open);
    openButton.setAttribute("aria-expanded", String(open));
    drawer.inert = !open;
    shell.inert = open;
    (open ? $("#menu-close") : openButton).focus({ preventScroll: true });
  }

  function showInfo(item) {
    $("#info-modal-title").textContent = item.label;
    $("#info-modal-description").textContent = item.info;
    $("#info-modal-status").hidden = true;
    modal.showModal();
    document.body.classList.add("no-scroll");
  }

  function renderMenu() {
    const list = document.createElement("ul");
    config.menu.forEach((item) => {
      const li = document.createElement("li");
      const node = document.createElement(item.info ? "button" : "a");
      node.className = "menu-link";
      node.innerHTML = '<span class="menu-link__main"><svg class="icon" aria-hidden="true"><use href="#i-' +
        item.icon + '"/></svg><span></span></span>';
      node.querySelector("span span").textContent = item.label;
      if (item.info) {
        node.type = "button";
      } else if (item.whatsapp) {
        node.href = waUrl;
        node.target = "_blank";
        node.rel = "noopener";
      } else {
        node.href = "#/" + item.route;
        li.className = "menu-split";
      }
      node.addEventListener("click", () => {
        setDrawer(false);
        if (item.info) showInfo(item);
      });
      li.appendChild(node);
      list.appendChild(li);
    });
    $("#drawer-menu").appendChild(list);
  }

  /* Riwayat dalam aplikasi, agar tombol kembali tahu apakah ada halaman sebelumnya. */
  let navIndex = 0;
  function syncHistory(initial) {
    if (history.state && Number.isInteger(history.state.survei)) {
      navIndex = history.state.survei;
      return;
    }
    navIndex = initial ? 0 : navIndex + 1;
    history.replaceState({ survei: navIndex }, "");
  }

  function goBack() {
    if (navIndex > 0) return history.back();
    history.replaceState({ survei: 0 }, "", "#/beranda");
    render(true);
  }

  function render(moveFocus) {
    const route = location.hash.replace(/^#\/?/, "") || "beranda";
    const isHome = route === "beranda";
    const page = isHome ? null : config.pages[route] ||
      { title: "Halaman tidak ditemukan", desc: "Alamat yang dibuka tidak tersedia.", missing: true };
    const isGuide = route === "panduan-edukasi";
    const isCreate = route === "buat" || route === "buat-kuesioner";
    const custom = isGuide || isCreate;

    setDrawer(false);
    $("#view-home").hidden = !isHome;
    $("#view-page").hidden = isHome;
    guidePage.hidden = !isGuide;
    createPage.hidden = !isCreate;
    $("#view-page").classList.toggle("page--guide", isGuide);
    $("#view-page").classList.toggle("page--create", isCreate);

    shell.classList.toggle("is-focus", !isHome);
    $("#app-header").classList.toggle("header--focus", !isHome);
    $("#header-brand").hidden = !isHome;
    $("#header-back").hidden = isHome;
    $("#header-title").hidden = isHome;
    $("#header-title").textContent = page ? page.title : "";

    if (page) {
      $("#page-title").textContent = page.title;
      $("#page-title").classList.add("sr-only");
      $("#page-title").hidden = custom;
      $("#page-desc").textContent = page.desc || "";
      $("#page-desc").hidden = custom;
    }
    $("#page-soon").hidden = custom || Boolean(page && page.missing);
    $("#page-missing").hidden = !(page && page.missing);

    document.title = config.appName + " — " + (page ? page.title : "Dari Ide, Jadi Temuan.");
    window.scrollTo(0, 0);
    if (moveFocus) $("#konten").focus({ preventScroll: true });
  }

  window.SURVEI_GUIDE.mount(guidePage);
  window.SURVEI_CREATE.mount(createPage);
  renderMenu();
  $$("[data-whatsapp]").forEach((a) => { a.href = waUrl; });

  openButton.addEventListener("click", () => setDrawer(true));
  $$("[data-drawer-close]").forEach((n) => n.addEventListener("click", () => setDrawer(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setDrawer(false); });

  $("#info-modal-x").addEventListener("click", () => modal.close());
  $("#info-modal-dismiss").addEventListener("click", () => modal.close());
  $("#info-modal-lock").addEventListener("click", () => { $("#info-modal-status").hidden = false; });
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.close(); });
  modal.addEventListener("close", () => document.body.classList.remove("no-scroll"));

  $$("[data-tab]").forEach((tab) => tab.addEventListener("click", () => {
    $$("[data-tab]").forEach((t) => t.setAttribute("aria-pressed", String(t === tab)));
    $$("[data-panel]").forEach((p) => { p.hidden = p.dataset.panel !== tab.dataset.tab; });
  }));
  $$("[data-scroll]").forEach((b) => b.addEventListener("click", () => {
    document.getElementById(b.dataset.scroll).scrollIntoView({ behavior: "smooth" });
  }));

  $("[data-skip]").addEventListener("click", (e) => { e.preventDefault(); $("#konten").focus(); });
  $("#header-back").addEventListener("click", goBack);
  window.addEventListener("hashchange", () => { syncHistory(false); render(true); });
  syncHistory(true);
  render(false);
})();
