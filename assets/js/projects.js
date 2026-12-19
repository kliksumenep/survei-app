import { OnlineApi } from "./online-api.js";

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function statusLabel(status) {
  if (status === "published") return "Aktif";
  if (status === "closed") return "Ditutup";
  if (status === "archived") return "Arsip";
  return "Draft";
}

function workspacePath(surveyId, section) {
  return `#/survei-saya/${encodeURIComponent(surveyId)}/${section}`;
}

function dateLabel(value) {
  if (!value) return "Tanggal pembaruan tidak tersedia";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Tanggal pembaruan tidak tersedia"
    : `diperbarui ${date.toLocaleString("id-ID")}`;
}

export async function mountProjects(root) {
  let user = null;
  let organizations = [];
  let surveys = [];
  let selectedOrganizationId = "";
  let loading = false;
  let errorMessage = "";
  let statusMessage = "";
  let responsesFor = "";
  let responses = [];

  function render() {
    root.replaceChildren();
    const heading = element("div", "projects-page__heading");
    heading.append(
      element("h2", "", "Survei Saya"),
      element("p", "", "Survei milik Anda dan organisasi.")
    );
    root.appendChild(heading);

    if (!OnlineApi.isConfigured()) {
      root.appendChild(element("p", "projects-page__notice is-error", "Supabase belum dikonfigurasi. Isi URL dan publishable key di assets/js/config.js sebelum menggunakan proyek online."));
      return;
    }

    if (!user) {
      const card = element("section", "projects-page__card");
      card.appendChild(element("h3", "", "Masuk untuk melihat survei Anda"));
      card.appendChild(element("p", "projects-page__muted", "Login diperlukan untuk melihat survei dan respons milik Anda atau organisasi. Draft lokal tetap tersedia di Builder."));
      const actions = element("div", "projects-page__actions");
      const accountLink = element("a", "projects-page__button", "Masuk ke Akun Saya");
      accountLink.href = "#/akun";
      const createLink = element("a", "projects-page__button secondary", "Buat survei lokal");
      createLink.href = "#/buat";
      actions.append(accountLink, createLink);
      card.appendChild(actions);
      root.appendChild(card);
    } else {
      const toolbar = element("div", "projects-page__toolbar");
      const account = element("span", "projects-page__muted", `Masuk sebagai ${user.email}`);
      const organizationSelect = element("select", "projects-page__select");
      organizationSelect.setAttribute("aria-label", "Pilih organisasi");
      organizations.forEach(organization => {
        const option = element("option", "", `${organization.name} · ${organization.role}`);
        option.value = organization.id;
        organizationSelect.appendChild(option);
      });
      organizationSelect.value = selectedOrganizationId;
      organizationSelect.addEventListener("change", () => {
        selectedOrganizationId = organizationSelect.value;
        surveys = [];
        responsesFor = "";
        responses = [];
        void loadSurveys();
      });
      const refresh = element("button", "projects-page__button", loading ? "Memuat…" : "Muat survei");
      refresh.type = "button";
      refresh.disabled = loading || !selectedOrganizationId;
      refresh.addEventListener("click", () => void loadSurveys());
      const signOut = element("button", "projects-page__button secondary", "Keluar");
      signOut.type = "button";
      signOut.addEventListener("click", async () => {
        try {
          await OnlineApi.signOut();
          user = null;
          organizations = [];
          surveys = [];
          responses = [];
          responsesFor = "";
          errorMessage = "";
          statusMessage = "";
        } catch (error) {
          errorMessage = OnlineApi.authMessage(error, "general");
        }
        render();
      });
      toolbar.append(account, organizationSelect, refresh, signOut);
      root.appendChild(toolbar);

      if (!organizations.length) {
        root.appendChild(element("p", "projects-page__notice", "Akun ini belum memiliki organisasi. Buat organisasi untuk mulai menyimpan survei."));
        const organizationForm = element("form", "projects-page__login");
        const organizationLabel = element("label", "", "Nama organisasi");
        const organizationName = element("input");
        organizationName.type = "text";
        organizationName.maxLength = 160;
        organizationName.required = true;
        organizationLabel.appendChild(organizationName);
        const createOrganization = element("button", "projects-page__button", "Buat organisasi");
        createOrganization.type = "submit";
        organizationForm.append(organizationLabel, createOrganization);
        organizationForm.addEventListener("submit", async event => {
          event.preventDefault();
          const name = organizationName.value.trim();
          if (!name) return;
          loading = true;
          errorMessage = "";
          statusMessage = "";
          render();
          try {
            const organizationId = await OnlineApi.createOrganization(name);
            organizations = await OnlineApi.listOrganizations();
            selectedOrganizationId = organizationId;
            statusMessage = "Organisasi berhasil dibuat.";
            await loadSurveys();
          } catch (error) {
            errorMessage = OnlineApi.authMessage(error, "general");
          } finally {
            loading = false;
            render();
          }
        });
        root.appendChild(organizationForm);
      }

      if (!surveys.length) {
        const empty = element("section", "projects-page__card");
        empty.appendChild(element("p", "projects-page__muted", "Belum ada survei di organisasi ini."));
        const create = element("a", "projects-page__button", "Buat survei baru");
        create.href = "#/buat";
        empty.appendChild(create);
        root.appendChild(empty);
      } else {
        const list = element("div", "projects-page__list");
        surveys.forEach(survey => {
          const card = element("article", "projects-page__survey");
          const copy = element("div");
          const meta = [
            survey.category ? ({
              academic: "Akademik",
              business: "Bisnis",
              organization: "Organisasi"
            }[survey.category] || survey.category) : "Kategori belum tersedia",
            statusLabel(survey.status),
            survey.latestVersionNumber
              ? `versi ${survey.latestVersionNumber}`
              : survey.status === "draft"
                ? "belum pernah dipublikasikan"
                : "versi publikasi belum tersedia",
            survey.responseCount === null || survey.responseCount === undefined
              ? "respons tidak tersedia"
              : `${survey.responseCount} respons`,
            dateLabel(survey.updatedAt)
          ];
          if (survey.status === "published" && survey.hasDraftChanges === true) {
            meta.splice(2, 0, "Ada Perubahan Draft");
          } else if (survey.status === "published" && survey.hasDraftChanges === null) {
            meta.splice(2, 0, "perubahan draft belum dapat dipastikan");
          }
          copy.append(
            element("strong", "", survey.title || "Survei tanpa judul"),
            element("small", "", meta.join(" · "))
          );
          card.appendChild(copy);
          const actions = element("div", "projects-page__actions");
          const selectedOrganization = organizations.find(item => item.id === selectedOrganizationId);
          const openProject = element("a", "projects-page__button", "Buka Proyek");
          openProject.href = workspacePath(survey.id, "ringkasan");
          actions.appendChild(openProject);
          if (selectedOrganization && ["owner", "admin", "editor"].includes(selectedOrganization.role)) {
            const edit = element("a", "projects-page__button secondary", "Edit");
            edit.href = workspacePath(survey.id, "builder");
            actions.appendChild(edit);
          }
          if (survey.status === "published" && survey.slug) {
            const publicLink = element("a", "projects-page__button secondary", "Preview");
            publicLink.href = `/s/${encodeURIComponent(survey.slug)}`;
            publicLink.target = "_blank";
            publicLink.rel = "noopener noreferrer";
            actions.appendChild(publicLink);
          } else if (selectedOrganization && ["owner", "admin", "editor"].includes(selectedOrganization.role)) {
            const preview = element("a", "projects-page__button secondary", "Buka Builder untuk Preview");
            preview.href = workspacePath(survey.id, "builder");
            actions.appendChild(preview);
          }
          const publicationLink = element("a", "projects-page__button secondary", "Publikasi");
          publicationLink.href = workspacePath(survey.id, "publikasi");
          actions.appendChild(publicationLink);
          if (selectedOrganization && ["owner", "admin", "analyst"].includes(selectedOrganization.role)) {
            const responseButton = element("button", "projects-page__button secondary", responsesFor === survey.id ? "Muat ulang respons" : "Lihat respons");
            responseButton.type = "button";
            responseButton.addEventListener("click", () => void loadResponses(survey.id));
            actions.appendChild(responseButton);
          }
          card.appendChild(actions);
          list.appendChild(card);
        });
        root.appendChild(list);
      }

      if (responsesFor) {
        const selected = surveys.find(survey => survey.id === responsesFor);
        const section = element("section", "projects-page__responses");
        section.append(
          element("h3", "", `Respons — ${selected?.title || "Survei"}`),
          element("p", "projects-page__muted", `${responses.length} respons terbaru (maksimal 100).`)
        );
        if (!responses.length) {
          section.appendChild(element("p", "projects-page__muted", "Belum ada respons tersimpan."));
        }
        responses.forEach(response => {
          const detail = document.createElement("details");
          detail.className = "projects-page__response";
          const date = response.submitted_at ? new Date(response.submitted_at).toLocaleString("id-ID") : "Tanggal tidak tersedia";
          const summary = element("summary", "", `${date} · versi ${response.version_number}`);
          const answers = element("pre");
          answers.textContent = JSON.stringify(response.answers, null, 2);
          detail.append(summary, answers);
          section.appendChild(detail);
        });
        root.appendChild(section);
      }
    }

    if (errorMessage) root.appendChild(element("p", "projects-page__notice is-error", errorMessage));
    if (statusMessage) root.appendChild(element("p", "projects-page__notice", statusMessage));
    if (loading) root.appendChild(element("p", "projects-page__muted", "Memuat data…"));
  }

  async function loadSurveys() {
    if (!selectedOrganizationId) return;
    loading = true;
    errorMessage = "";
    render();
    try {
      surveys = await OnlineApi.listSurveys(selectedOrganizationId);
      const organization = organizations.find(item => item.id === selectedOrganizationId);
      if (organization && ["owner", "admin", "analyst"].includes(organization.role)) {
        const counts = await Promise.all(surveys.map(survey => OnlineApi.countResponses(survey.id)));
        surveys = surveys.map((survey, index) => ({ ...survey, responseCount: counts[index] }));
      } else {
        surveys = surveys.map(survey => ({ ...survey, responseCount: null }));
      }
      responsesFor = "";
      responses = [];
    } catch (error) {
      errorMessage = OnlineApi.authMessage(error, "general");
    } finally {
      loading = false;
      render();
    }
  }

  async function loadResponses(surveyId) {
    loading = true;
    errorMessage = "";
    responsesFor = "";
    responses = [];
    render();
    try {
      responses = await OnlineApi.listResponses(surveyId);
      responsesFor = surveyId;
    } catch (error) {
      errorMessage = OnlineApi.authMessage(error, "general");
    } finally {
      loading = false;
      render();
    }
  }

  async function refresh() {
    if (!OnlineApi.isConfigured()) {
      render();
      return;
    }
    loading = true;
    render();
    try {
      user = await OnlineApi.getUser();
      organizations = user ? await OnlineApi.listOrganizations() : [];
      if (!organizations.some(item => item.id === selectedOrganizationId)) {
        selectedOrganizationId = organizations[0]?.id || "";
      }
      surveys = selectedOrganizationId
        ? await OnlineApi.listSurveys(selectedOrganizationId)
        : [];
      const selectedOrganization = organizations.find(item => item.id === selectedOrganizationId);
      if (selectedOrganization && ["owner", "admin", "analyst"].includes(selectedOrganization.role)) {
        const counts = await Promise.all(surveys.map(survey => OnlineApi.countResponses(survey.id)));
        surveys = surveys.map((survey, index) => ({ ...survey, responseCount: counts[index] }));
      } else {
        surveys = surveys.map(survey => ({ ...survey, responseCount: null }));
      }
      responsesFor = "";
      responses = [];
      errorMessage = "";
    } catch (error) {
      errorMessage = OnlineApi.authMessage(error, "general");
    } finally {
      loading = false;
      render();
    }
  }

  await refresh();
  return { refresh, destroy() { root.replaceChildren(); } };
}
