/* Survei App: navigasi, menu samping, dan modal (JavaScript vanilla). */
(function () {
  "use strict";

  const config = window.SURVEI_CONFIG;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);
  const routeByPath = new Map(config.routes.map((route) => [route.path, route]));
  const shell = $("#app-shell");
  const layer = $("#drawer-layer");
  const publicSurveyRoot = $("#public-survey-root");
  const drawer = $("#drawer");
  const openButton = $("#menu-open");
  const modal = $("#info-modal");
  const guidePage = $("#guide-page");
  const createPage = $("#create-page");
  const projectsPage = $("#projects-page");
  const projectWorkspacePage = $("#project-workspace-page");
  const examplesPage = $("#examples-page");
  const accountPage = $("#account-page");
  const masterAdminPage = $("#master-admin-page");
  const dashboardView = $("#view-dashboard");
  const primaryNav = $("#primary-nav");
  const bootstrapIconNames = {
    house: "house",
    folder: "folder2",
    plus: "plus",
    "book-open": "book",
    "user-round": "person",
    "chart-pie": "pie-chart",
    "file-text": "file-earmark-text",
    send: "send",
    info: "info-circle",
    "file-plus-2": "file-earmark-plus",
    "chart-column": "bar-chart",
    "message-circle": "chat-dots",
    "shield-lock": "shield-lock"
  };
  const waUrl = "https://wa.me/" + config.whatsapp.number + "?text=" + encodeURIComponent(config.whatsapp.message);
  let navIndex = 0;
  let builderMountPromise = null;
  let builderHandle = null;
  let builderCleanupRegistered = false;
  let builderRequested = false;
  let createCatalogMountPromise = null;
  let createCatalogHandle = null;
  let projectsMountPromise = null;
  let projectsHandle = null;
  let projectWorkspaceMountPromise = null;
  let projectWorkspaceHandle = null;
  let dashboardMountPromise = null;
  let dashboardHandle = null;
  let examplesMountPromise = null;
  let examplesHandle = null;
  let accountMountPromise = null;
  let accountHandle = null;
  let masterAdminMountPromise = null;
  let masterAdminHandle = null;
  let superAdminAccess = false;
  let publicSurveyHandle = null;
  let publicSurveySlug = "";
  let publicMountToken = 0;
  let pendingMasterConfig = null;

  function clearPublicSurvey() {
    publicMountToken += 1;
    if (publicSurveyHandle) {
      publicSurveyHandle.destroy();
      publicSurveyHandle = null;
    }
    publicSurveySlug = "";
    publicSurveyRoot.replaceChildren();
    publicSurveyRoot.hidden = true;
  }

  function loadProjectWorkspace(surveyId, section) {
    if (projectWorkspaceHandle) {
      void projectWorkspaceHandle.setRoute(surveyId, section);
      return;
    }
    if (projectWorkspaceMountPromise) {
      void projectWorkspaceMountPromise.then(handle => handle.setRoute(surveyId, section));
      return;
    }
    projectWorkspacePage.replaceChildren();
    projectWorkspaceMountPromise = import("./project-workspace.js")
      .then(module => module.mountProjectWorkspace(projectWorkspacePage, surveyId, section))
      .then(handle => {
        projectWorkspaceHandle = handle;
        if (resolveCurrentRoute().view !== "project-workspace") handle.suspend();
        return handle;
      })
      .catch(error => {
        console.error("Workspace proyek gagal dimuat.", error);
        const status = document.createElement("p");
        status.className = "project-workspace__notice is-error";
        status.setAttribute("role", "alert");
        status.textContent = "Workspace proyek gagal dimuat: " + error.message;
        projectWorkspacePage.replaceChildren(status);
        projectWorkspaceMountPromise = null;
        throw error;
      });
    void projectWorkspaceMountPromise.catch(() => {});
  }

  function consumePendingMaster() {
    if (!builderHandle || !pendingMasterConfig) return;
    const config = pendingMasterConfig;
    pendingMasterConfig = null;
    try {
      builderHandle.createProjectFromMaster(config);
    } catch (error) {
      console.error("Master gagal digunakan.", error);
      const status = document.createElement("p");
      status.className = "note";
      status.setAttribute("role", "alert");
      status.textContent = "Master gagal digunakan: " + error.message;
      createPage.prepend(status);
    }
  }

  function disposeCreateCatalog() {
    if (createCatalogHandle) {
      createCatalogHandle.destroy();
      createCatalogHandle = null;
    }
    createCatalogMountPromise = null;
  }

  function resetBuilder() {
    if (builderHandle) {
      builderHandle.destroy();
      builderHandle = null;
    }
    builderMountPromise = null;
    createPage.replaceChildren();
  }

  function loadCreateCatalog() {
    if (builderMountPromise && !builderHandle) {
      void builderMountPromise.then(() => {
        if (!builderRequested) {
          resetBuilder();
          loadCreateCatalog();
        }
      });
      return;
    }
    if (builderHandle) resetBuilder();
    if (createCatalogHandle || createCatalogMountPromise) return;
    createPage.replaceChildren();
    createCatalogMountPromise = import("./examples.js")
      .then(module => module.mountExamples(createPage, { createMode: true }))
      .then(handle => { createCatalogHandle = handle; })
      .catch(error => {
        console.error("Katalog template gagal dimuat.", error);
        createCatalogMountPromise = null;
        const status = document.createElement("p");
        status.className = "dashboard-notice is-error";
        status.setAttribute("role", "alert");
        status.textContent = "Katalog template gagal dimuat: " + error.message;
        createPage.replaceChildren(status);
      });
  }

  function loadProjects() {
    if (projectsHandle) {
      void projectsHandle.refresh();
      return;
    }
    if (projectsMountPromise) return;
    projectsPage.replaceChildren();
    projectsMountPromise = import("./projects.js")
      .then(module => module.mountProjects(projectsPage))
      .then(handle => { projectsHandle = handle; })
      .catch(error => {
        console.error("Halaman Proyek gagal dimuat.", error);
        const status = document.createElement("p");
        status.className = "projects-page__notice is-error";
        status.setAttribute("role", "alert");
        status.textContent = "Halaman Proyek gagal dimuat: " + error.message;
        projectsPage.replaceChildren(status);
      });
  }

  function loadDashboard() {
    if (dashboardHandle) {
      void dashboardHandle.refresh();
      return;
    }
    if (dashboardMountPromise) return;
    dashboardView.replaceChildren();
    dashboardMountPromise = import("./dashboard.js")
      .then(module => module.mountDashboard(dashboardView))
      .then(handle => { dashboardHandle = handle; })
      .catch(error => {
        console.error("Beranda gagal dimuat.", error);
        const status = document.createElement("p");
        status.className = "dashboard-notice is-error";
        status.setAttribute("role", "alert");
        status.textContent = "Beranda gagal dimuat: " + error.message;
        dashboardView.replaceChildren(status);
      });
  }

  function loadExamples() {
    if (examplesMountPromise) return;
    examplesPage.replaceChildren();
    examplesMountPromise = import("./examples.js")
      .then(module => module.mountExamples(examplesPage))
      .then(handle => { examplesHandle = handle; })
      .catch(error => {
        console.error("Contoh survei gagal dimuat.", error);
        const status = document.createElement("p");
        status.className = "dashboard-notice is-error";
        status.setAttribute("role", "alert");
        status.textContent = "Contoh survei gagal dimuat: " + error.message;
        examplesPage.replaceChildren(status);
      });
  }

  function loadAccount() {
    if (accountHandle) {
      void accountHandle.refresh();
      return;
    }
    if (accountMountPromise) return;
    accountPage.replaceChildren();
    accountMountPromise = import("./account.js")
      .then(module => module.mountAccount(accountPage))
      .then(handle => { accountHandle = handle; })
      .catch(error => {
        console.error("Akun gagal dimuat.", error);
        const status = document.createElement("p");
        status.className = "dashboard-notice is-error";
        status.setAttribute("role", "alert");
        status.textContent = "Akun gagal dimuat: " + error.message;
        accountPage.replaceChildren(status);
      });
  }

  function loadMasterAdmin() {
    if (masterAdminHandle) {
      void masterAdminHandle.refresh();
      return;
    }
    if (masterAdminMountPromise) return;
    masterAdminPage.replaceChildren();
    masterAdminMountPromise = import("./control-center.js")
      .then(module => module.mountControlCenter(masterAdminPage))
      .then(handle => { masterAdminHandle = handle; })
      .catch(error => {
        console.error("Control Center gagal dimuat.", error);
        const status = document.createElement("p");
        status.className = "cc-inline-notice is-error";
        status.setAttribute("role", "alert");
        status.textContent = "Control Center gagal dimuat. Coba muat ulang halaman.";
        masterAdminPage.replaceChildren(status);
      });
  }

  function renderPublicSurvey(slug) {
    shell.hidden = true;
    layer.hidden = true;
    publicSurveyRoot.hidden = false;
    if (publicSurveySlug === slug) return;

    clearPublicSurvey();
    publicSurveyRoot.hidden = false;
    publicSurveySlug = slug;
    const requestToken = ++publicMountToken;
    import("./public-survey.js")
      .then(module => module.mountPublicSurvey(publicSurveyRoot, slug))
      .then(handle => {
        if (requestToken !== publicMountToken) {
          handle.destroy();
          return;
        }
        publicSurveyHandle = handle;
      })
      .catch(error => {
        if (requestToken !== publicMountToken) return;
        publicSurveySlug = "";
        const status = document.createElement("p");
        status.className = "public-survey__error";
        status.setAttribute("role", "alert");
        status.textContent = error instanceof Error ? error.message : "Survei gagal dimuat.";
        const retry = document.createElement("button");
        retry.type = "button";
        retry.className = "public-survey__retry";
        retry.textContent = "Coba lagi";
        retry.addEventListener("click", () => renderPublicSurvey(slug));
        publicSurveyRoot.replaceChildren(status, retry);
      });
  }

  function loadBuilder() {
    if (builderMountPromise) return;
    disposeCreateCatalog();
    const loading = document.createElement("p");
    loading.className = "note";
    loading.textContent = "Memuat Builder…";
    createPage.replaceChildren(loading);
    builderMountPromise = import("./builder.js")
      .then((builder) => builder.mount(createPage))
      .then((handle) => {
        builderHandle = handle;
        consumePendingMaster();
        if (!builderCleanupRegistered) {
          window.addEventListener("pagehide", () => builderHandle?.destroy(), {once:true});
          builderCleanupRegistered = true;
        }
      })
      .catch((error) => {
        console.error("Builder gagal dimuat.", error);
        const status = document.createElement("p");
        status.className = "note";
        status.setAttribute("role", "alert");
        status.textContent = "Builder gagal dimuat: " + error.message;
        createPage.replaceChildren(status);
      });
  }

  function canonicalPath(path) {
    return config.aliases[path] || path;
  }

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

  function createRouteLink(route, className) {
    const iconName = bootstrapIconNames[route.icon];
    if (!iconName) throw new Error("Ikon navigasi tidak dikenali: " + route.icon);
    const node = document.createElement("a");
    node.className = className || "menu-link";
    node.href = "#/" + route.path;
    node.dataset.route = route.path;
    node.innerHTML = '<span class="menu-link__main"><i class="bi bi-' +
      iconName + ' icon" aria-hidden="true"></i><span></span></span>';
    node.querySelector("span span").textContent = route.label;
    node.addEventListener("click", () => setDrawer(false));
    return node;
  }

  function renderMenu() {
    const list = document.createElement("ul");

    config.routes.filter((route) =>
      route.path && (route.primary || route.superAdminOnly && superAdminAccess)
    ).forEach((route) => {
      const li = document.createElement("li");
      li.appendChild(createRouteLink(route));
      list.appendChild(li);
    });
    $("#drawer-menu").replaceChildren(list);
  }

  function renderPrimaryNav() {
    const list = $("#primary-nav-list");
    list.replaceChildren();
    config.routes.filter((route) => route.primary).forEach((route) => {
      const iconName = bootstrapIconNames[route.icon];
      if (!iconName) throw new Error("Ikon navigasi tidak dikenali: " + route.icon);
      const li = document.createElement("li");
      const link = document.createElement("a");
      link.href = "#/" + route.path;
      link.dataset.route = route.path;
      link.setAttribute("aria-label", route.title);
      link.title = route.title;

      if (route.path === "buat") {
        link.className = "bottom-nav__create";
        link.innerHTML = '<span class="bottom-nav__fab"><i class="bi bi-' +
          iconName + ' icon" aria-hidden="true"></i></span>';
      } else if (route.path === "beranda") {
        link.innerHTML = '<i class="bi bi-' +
          iconName + ' icon" aria-hidden="true"></i>';
      } else {
        const shortLabel = route.path === "survei-saya"
          ? "Survei"
          : route.path === "contoh-survei"
            ? "Master"
            : route.path === "akun"
              ? "Akun"
              : route.label;
        link.innerHTML = '<i class="bi bi-' +
          iconName + ' icon" aria-hidden="true"></i><span>' + shortLabel + "</span>";
      }

      li.appendChild(link);
      list.appendChild(li);
    });
  }

  async function refreshMasterAdminNavigation() {
    let access = false;
    try {
      const { OnlineApi } = await import("./online-api.js");
      access = await OnlineApi.isSuperAdmin();
    } catch (error) {
      console.error("Pemeriksaan akses Super Admin gagal.", error);
    }
    if (superAdminAccess === access) return;
    superAdminAccess = access;
    renderMenu();
    renderPrimaryNav();
    if (resolveCurrentRoute().view === "master-admin") {
      void masterAdminHandle?.refresh();
    }
  }

  function updateActiveRoute(path) {
    $$("[data-route]").forEach((node) => {
      if (node.dataset.route === path ||
          (path.startsWith("survei-saya/") && node.dataset.route === "survei-saya")) {
        node.setAttribute("aria-current", "page");
      }
      else node.removeAttribute("aria-current");
    });
  }

  function resolveCurrentRoute() {
    const rawPath = location.hash.replace(/^#\/?/, "");
    if (!rawPath) {
      if (location.hash) {
        history.replaceState({ ...(history.state || {}), survei: navIndex }, "", location.pathname + location.search);
      }
      return routeByPath.get("");
    }

    const path = canonicalPath(rawPath);
    if (path !== rawPath) {
      history.replaceState({ ...(history.state || {}), survei: navIndex }, "", "#/" + path);
    }
    const projectMatch = path.match(/^survei-saya\/([0-9a-f-]{36})\/([a-z-]+)$/i);
    if (projectMatch && config.projectSections.some(section => section.path === projectMatch[2])) {
      const section = config.projectSections.find(item => item.path === projectMatch[2]);
      return {
        path,
        title: section.title,
        desc: "",
        view: "project-workspace",
        projectId: projectMatch[1],
        projectSection: section.path
      };
    }
    return routeByPath.get(path) || {
      path,
      title: "Halaman tidak ditemukan",
      desc: "Alamat yang dibuka tidak tersedia.",
      view: "missing"
    };
  }

  function render(moveFocus) {
    const publicMatch = location.pathname.match(/^\/s\/([a-z0-9-]+)\/?$/i);
    if (publicMatch) {
      renderPublicSurvey(publicMatch[1].toLowerCase());
      document.title = "Survei Responden — Survei App";
      return;
    }
    clearPublicSurvey();
    shell.hidden = false;
    layer.hidden = false;
    const route = resolveCurrentRoute();
    const isLanding = route.view === "landing";
    const isDashboard = route.view === "dashboard";
    const page = isLanding || isDashboard ? null : route;
    const isGuide = route.view === "guide";
    const isCreate = route.view === "create";
    const isProjects = route.view === "projects";
    const isExamples = route.view === "examples";
    const isAccount = route.view === "account";
    const isMasterAdmin = route.view === "master-admin";
    const isProjectWorkspace = route.view === "project-workspace";
    const custom = isGuide || isCreate || isProjects || isExamples || isAccount || isMasterAdmin || isProjectWorkspace;
    const isFocus = !isLanding && !isDashboard;

    setDrawer(false);
    $("#view-landing").hidden = !isLanding;
    dashboardView.hidden = !isDashboard;
    $("#view-page").hidden = isLanding || isDashboard;
    primaryNav.hidden = isLanding || isCreate || isMasterAdmin;
    $("#konten").classList.toggle("without-bottom-nav", isLanding || isCreate || isMasterAdmin);
    $("#konten").classList.toggle("is-dashboard", isDashboard);
    $("#konten").classList.toggle("is-control-center", isMasterAdmin);
    guidePage.hidden = !isGuide;
    createPage.hidden = !isCreate;
    projectsPage.hidden = !isProjects;
    projectWorkspacePage.hidden = !isProjectWorkspace;
    examplesPage.hidden = !isExamples;
    accountPage.hidden = !isAccount;
    masterAdminPage.hidden = !isMasterAdmin;
    if (isDashboard) loadDashboard();
    if (isCreate) {
      if (builderRequested) loadBuilder();
      else loadCreateCatalog();
    }
    if (isProjects) loadProjects();
    if (isProjectWorkspace) loadProjectWorkspace(route.projectId, route.projectSection);
    else projectWorkspaceHandle?.suspend();
    if (isExamples) loadExamples();
    if (isAccount) loadAccount();
    if (isMasterAdmin) loadMasterAdmin();
    $("#view-page").classList.toggle("page--guide", isGuide);
    $("#view-page").classList.toggle("page--create", isCreate);

    shell.classList.toggle("is-focus", isFocus);
    $("#app-header").classList.toggle("header--focus", isFocus);
    $("#app-header").classList.toggle("header--create", isCreate);
    $("#app-header").classList.toggle("header--control-center", isMasterAdmin);
    $("#header-brand").hidden = isFocus;
    $("#header-back").hidden = !isFocus;
    $("#header-title").hidden = !isFocus;
    $("#header-title").textContent = page ? page.title : "";
    openButton.hidden = isDashboard || isCreate;

    if (page) {
      $("#page-title").textContent = page.title;
      $("#page-title").classList.add("sr-only");
      $("#page-title").hidden = custom;
      $("#page-desc").textContent = page.desc || "";
      $("#page-desc").hidden = custom;
    }
    $("#page-soon").hidden = custom || route.view === "missing";
    $("#page-missing").hidden = route.view !== "missing";

    updateActiveRoute(route.path);
    document.title = config.appName + " — " +
      (isLanding ? "Dari Ide, Jadi Temuan." : route.title);
    window.scrollTo(0, 0);
    if (moveFocus) $("#konten").focus({ preventScroll: true });
  }

  function navigate(path, options) {
    const target = canonicalPath(path);
    if (target === "buat" && !(options && options.openBuilder)) {
      builderRequested = false;
      pendingMasterConfig = null;
    }
    const current = resolveCurrentRoute();
    if (current.path === target) {
      if (target === "buat") {
        if (builderRequested) loadBuilder();
        else loadCreateCatalog();
      }
      setDrawer(false);
      return;
    }

    navIndex += 1;
    history.pushState({ ...(history.state || {}), survei: navIndex }, "", "#/" + target);
    render(true);
  }

  window.addEventListener("survei:use-master", event => {
    const config = event.detail && event.detail.config;
    if (!config) return;
    pendingMasterConfig = config;
    builderRequested = true;
    navigate("buat", { openBuilder: true });
    loadBuilder();
    consumePendingMaster();
  });
  window.addEventListener("survei:continue-local", event => {
    const surveyId = event.detail && event.detail.surveyId;
    if (typeof surveyId !== "string" || !surveyId) return;
    try {
      resetBuilder();
      const state = JSON.parse(localStorage.getItem("survei-app-builder:v1") || "null");
      if (!state || !Array.isArray(state.surveys) ||
          !state.surveys.some(survey => survey.surveyId === surveyId)) {
        throw new Error("Draft lokal tidak ditemukan. Muat ulang Beranda lalu coba lagi.");
      }
      state.activeSurveyId = surveyId;
      localStorage.setItem("survei-app-builder:v1", JSON.stringify(state));
      builderRequested = true;
      navigate("buat", { openBuilder: true });
      loadBuilder();
    } catch (error) {
      const status = document.createElement("p");
      status.className = "dashboard-notice is-error";
      status.setAttribute("role", "alert");
      status.textContent = "Draft tidak dapat dilanjutkan: " + error.message;
      dashboardView.prepend(status);
    }
  });
  window.addEventListener("survei:auth-changed", () => {
    void refreshMasterAdminNavigation();
  });

  function handleRouteClick(event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[href^="#/"]');
    if (!link || link.target && link.target !== "_self" || link.hasAttribute("download")) return;
    event.preventDefault();
    navigate(link.getAttribute("href").replace(/^#\/?/, ""));
  }

  function goBack() {
    if (navIndex > 0) {
      history.back();
      return;
    }

    history.replaceState({ ...(history.state || {}), survei: 0 }, "", "#/beranda");
    navIndex = 0;
    render(true);
  }

  function renderPasswordRecovery(OnlineApi, errorMessage) {
    clearPublicSurvey();
    shell.hidden = true;
    layer.hidden = true;
    publicSurveyRoot.hidden = false;
    publicSurveyRoot.replaceChildren();

    const panel = document.createElement("section");
    panel.className = "auth-recovery";
    const title = document.createElement("h1");
    title.textContent = "Atur kata sandi baru";
    const description = document.createElement("p");
    description.textContent = "Buat kata sandi baru untuk akun Survei App.";
    panel.append(title, description);

    const status = document.createElement("p");
    status.className = errorMessage ? "auth-recovery__status is-error" : "auth-recovery__status";
    status.setAttribute("role", errorMessage ? "alert" : "status");
    status.textContent = errorMessage || "";

    if (!errorMessage) {
      const form = document.createElement("form");
      const passwordLabel = document.createElement("label");
      passwordLabel.textContent = "Kata sandi baru";
      const password = document.createElement("input");
      password.type = "password";
      password.autocomplete = "new-password";
      passwordLabel.appendChild(password);

      const confirmLabel = document.createElement("label");
      confirmLabel.textContent = "Ulangi kata sandi baru";
      const confirmation = document.createElement("input");
      confirmation.type = "password";
      confirmation.autocomplete = "new-password";
      confirmLabel.appendChild(confirmation);

      const submit = document.createElement("button");
      submit.type = "submit";
      submit.textContent = "Simpan kata sandi";
      form.append(passwordLabel, confirmLabel, submit);
      form.addEventListener("submit", async event => {
        event.preventDefault();
        if (!password.value) {
          status.textContent = "Kata sandi belum memenuhi ketentuan keamanan.";
          status.classList.add("is-error");
          return;
        }
        if (password.value !== confirmation.value) {
          status.textContent = "Kata sandi yang dimasukkan tidak sama.";
          status.classList.add("is-error");
          return;
        }
        submit.disabled = true;
        status.textContent = "Menyimpan kata sandi…";
        status.classList.remove("is-error");
        try {
          await OnlineApi.setNewPassword(password.value);
          form.hidden = true;
          status.textContent = "Kata sandi berhasil diperbarui. Silakan masuk kembali.";
        } catch (error) {
          status.textContent = OnlineApi.authMessage(error, "reset");
          status.classList.add("is-error");
          submit.disabled = false;
        }
      });
      panel.appendChild(form);
    }

    const returnLink = document.createElement("a");
    returnLink.href = "#/akun";
    returnLink.textContent = "Masuk ke akun";
    panel.append(status, returnLink);
    publicSurveyRoot.appendChild(panel);
  }

  async function initializeApp() {
    const hasCallback = /(?:access_token|error_description|error|type)=/.test(
      `${location.hash}&${location.search}`
    );
    if (hasCallback) {
      shell.hidden = true;
      layer.hidden = true;
      publicSurveyRoot.hidden = false;
      publicSurveyRoot.textContent = "Memverifikasi tautan autentikasi…";
    }

    let authApi = null;
    try {
      const { OnlineApi } = await import("./online-api.js");
      authApi = OnlineApi;
      const callback = await OnlineApi.consumeAuthCallback();
      if (callback) {
        history.replaceState(
          { ...(history.state || {}), survei: navIndex },
          "",
          location.pathname + location.search
        );
        if (callback.error) {
          renderPasswordRecovery(OnlineApi, OnlineApi.authMessage(new Error(callback.error), "reset"));
          return;
        }
        if (callback.type === "recovery") {
          renderPasswordRecovery(OnlineApi, "");
          return;
        }
        if (callback.type === "signup") {
          history.replaceState(
            { ...(history.state || {}), survei: navIndex },
            "",
            "#/beranda"
          );
        }
      }
      await refreshMasterAdminNavigation();
      render(false);
    } catch (error) {
      if (hasCallback) {
        history.replaceState(
          { ...(history.state || {}), survei: navIndex },
          "",
          location.pathname + location.search
        );
        renderPasswordRecovery(authApi,
          authApi
            ? authApi.authMessage(error, "reset")
            : "Tautan pengaturan ulang kata sandi tidak valid atau sudah kedaluwarsa. Minta tautan baru.");
        return;
      }
      render(false);
      console.error("Pemulihan sesi Supabase gagal.", error);
    }
  }

  window.SURVEI_GUIDE.mount(guidePage);
  window.addEventListener("pagehide", () => {
    projectsHandle?.destroy();
    projectWorkspaceHandle?.destroy();
    dashboardHandle?.destroy();
    examplesHandle?.destroy();
    accountHandle?.destroy();
    masterAdminHandle?.destroy();
  }, {once:true});
  renderMenu();
  renderPrimaryNav();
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
  document.addEventListener("click", handleRouteClick);
  window.addEventListener("popstate", (event) => {
    navIndex = event.state && Number.isInteger(event.state.survei) ? event.state.survei : 0;
    render(true);
  });
  window.addEventListener("hashchange", () => {
    navIndex = history.state && Number.isInteger(history.state.survei) ? history.state.survei : navIndex;
    render(true);
  });
  navIndex = history.state && Number.isInteger(history.state.survei) ? history.state.survei : 0;
  history.replaceState({ ...(history.state || {}), survei: navIndex }, "", location.href);
  void initializeApp();
})();
