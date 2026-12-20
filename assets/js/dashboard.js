import { OnlineApi } from "./online-api.js";

function node(tag, className, text) {
  const item = document.createElement(tag);
  if (className) item.className = className;
  if (text !== undefined) item.textContent = text;
  return item;
}

function link(text, href, className) {
  const item = node("a", className, text);
  item.href = href;
  return item;
}

function localDrafts() {
  const raw = localStorage.getItem("survei-app-builder:v1");
  if (!raw) return { surveys: [], error: "" };
  try {
    const state = JSON.parse(raw);
    if (!Array.isArray(state.surveys)) throw new Error("Format draft lokal tidak dikenali.");
    return {
      surveys: state.surveys.map(item => ({
        id: item.surveyId,
        title: item.draft?.survey?.title || "Survei tanpa judul",
        status: "draft",
        local: true
      }))
    };
  } catch (error) {
    return { surveys: [], error: error.message };
  }
}

function statusLabel(status) {
  if (status === "published") return "Terbit";
  if (status === "completed" || status === "finished") return "Selesai";
  return "Draft";
}

export async function mountDashboard(root) {
  let destroyed = false;

  function renderError(error) {
    const local = localDrafts();
    render(null, [], local.surveys, 0, local);
    const message = node("section", "dashboard-notice is-error",
      `Survei online belum dapat dimuat. Draft lokal tetap tersedia. ${error.message}`);
    message.setAttribute("role", "alert");
    const retry = node("button", "dashboard-button secondary", "Coba muat lagi");
    retry.type = "button";
    retry.addEventListener("click", () => void refresh());
    message.appendChild(retry);
    const heading = root.querySelector(".dashboard-greeting");
    heading?.after(message);
  }

  function render(user, organizations, surveys, responses, local) {
    root.replaceChildren();
    const heading = node("section", "dashboard-greeting");
    const greeting = node("p", "dashboard-eyebrow", "Beranda");
    const title = node("h1", "dashboard-title", "Selamat datang kembali!");
    const name = node("p", "dashboard-name", user?.name || user?.email || "Survei App");
    const intro = node("p", "dashboard-intro", "Mau membuat survei apa hari ini?");
    heading.append(greeting, title, name, intro);
    root.appendChild(heading);

    if (!user) {
      const notice = node("section", "dashboard-notice", "Masuk ke akun Anda untuk melihat survei organisasi dan jumlah respons terbaru.");
      notice.appendChild(link("Masuk ke Akun Saya", "#/akun", "dashboard-button"));
      root.appendChild(notice);
    }

    if (user && !organizations.length) {
      const notice = node("section", "dashboard-notice", "Akun Anda belum terhubung ke organisasi. Buat organisasi agar survei online dapat disimpan dan dikelola.");
      notice.appendChild(link("Atur organisasi", "#/akun", "dashboard-button"));
      root.appendChild(notice);
    }

    const draftCount = surveys.filter(item => item.status !== "published" &&
      item.status !== "completed" && item.status !== "finished").length;
    const publishedCount = surveys.filter(item => item.status === "published").length;
    const listSection = node("section", "dashboard-surveys");
    const listHeading = node("div", "dashboard-section-heading");
    listHeading.append(
      node("h2", "", "Survei terbaru"),
      link("Lihat semua", "#/survei-saya", "dashboard-text-link")
    );
    listSection.appendChild(listHeading);

    const summary = node("section", "dashboard-summary");
    summary.setAttribute("aria-label", "Ringkasan survei");
    [
      [String(surveys.length), "Survei"],
      [String(draftCount), "Draft"],
      [String(publishedCount), "Terbit"],
      [String(responses), "Respons"]
    ].forEach(([value, label]) => {
      const card = node("article", "dashboard-stat");
      card.append(node("strong", "", value), node("span", "", label));
      summary.appendChild(card);
    });
    root.appendChild(summary);

    const createSection = node("section", "dashboard-create");
    createSection.append(
      node("h2", "", "Siap membuat survei berikutnya?"),
      node("p", "", "Pilih contoh siap pakai, lalu sesuaikan dengan kebutuhan Anda.")
    );
    const createSurvey = link("+ Buat Survei Baru", "#/buat", "dashboard-button");
    createSection.appendChild(createSurvey);
    root.appendChild(createSection);

    if (surveys.length) {
      const list = node("div", "dashboard-survey-list");
      surveys.slice(0, 6).forEach(survey => {
        const card = node("article", "dashboard-survey");
        const copy = node("div", "dashboard-survey__copy");
        copy.append(
          node("strong", "", survey.title || "Survei tanpa judul"),
          node("span", "", survey.local ? "Tersimpan di perangkat ini" : survey.organizationName)
        );
        const details = node("div", "dashboard-survey__details");
        const status = node("span", "dashboard-status", statusLabel(survey.status));
        details.append(status);
        details.append(node("span", "dashboard-response-count",
          survey.local ? "Belum diterbitkan" : `${survey.responseCount} respons`));
        const action = survey.local && survey.status !== "published"
          ? node("button", "dashboard-button secondary dashboard-survey__action", "Lanjutkan")
          : link("Kelola survei", "#/survei-saya", "dashboard-button secondary dashboard-survey__action");
        if (survey.local && survey.status !== "published") {
          action.type = "button";
          action.addEventListener("click", () => {
            window.dispatchEvent(new CustomEvent("survei:continue-local", {
              detail: { surveyId: survey.id }
            }));
          });
        }
        details.append(action);
        card.append(copy, details);
        list.appendChild(card);
      });
      listSection.appendChild(list);
    } else {
      listSection.appendChild(node("div", "dashboard-empty",
        "Belum ada survei. Mulai dengan survei baru atau lihat contoh yang tersedia."));
      listSection.appendChild(link("Lihat contoh survei", "#/contoh-survei", "dashboard-text-link"));
    }
    root.appendChild(listSection);

    if (local.error) {
      root.appendChild(node("p", "dashboard-notice is-error", `Draft lokal tidak dapat ditampilkan: ${local.error}`));
    }
  }

  async function refresh() {
    if (destroyed) return;
    root.replaceChildren(node("p", "dashboard-loading", "Memuat survei Anda…"));
    try {
      if (!OnlineApi.isConfigured()) throw new Error("Supabase belum dikonfigurasi. Draft lokal masih dapat digunakan melalui Buat Survei.");
      const user = await OnlineApi.getUser();
      const organizations = user ? await OnlineApi.listOrganizations() : [];
      const onlineSurveys = [];
      for (const organization of organizations) {
        const items = await OnlineApi.listSurveys(organization.id);
        items.forEach(item => onlineSurveys.push({ ...item, organizationName: organization.name }));
      }

      const counts = await Promise.all(onlineSurveys.map(item => OnlineApi.countResponses(item.id)));
      const onlineWithCounts = onlineSurveys.map((item, index) => ({
        ...item,
        responseCount: counts[index],
        local: false
      }));
      const remoteIds = new Set(onlineWithCounts.map(item => item.id));
      const local = localDrafts();
      const localOnly = local.surveys.filter(item => !remoteIds.has(item.id));
      const surveys = [...onlineWithCounts, ...localOnly];
      const responseTotal = counts.reduce((total, count) => total + count, 0);
      if (!destroyed) render(user, organizations, surveys, responseTotal, local);
    } catch (error) {
      if (!destroyed) renderError(error);
    }
  }

  await refresh();
  return {
    refresh,
    destroy() {
      destroyed = true;
      root.replaceChildren();
    }
  };
}
