import { OnlineApi } from "./online-api.js";
import {
  buildResponsesCsv,
  matchesResponseFilters,
  responseDetailRows,
  responseViewState
} from "./response-tools.js";
import "../../shared/survei-renderer.js";
import { createProductionReportDocument } from "./production-report-engine.js";
import {
  applyDemoReportDesign,
  createAcademicDesign,
  createDefaultSurveiAppDesign,
  createProfessionalDesign,
  readDemoReportDesignTemplates,
  saveDemoReportDesign,
  duplicateDemoReportDesign,
  deleteDemoReportDesign,
  resetDemoReportDesign,
  readProjectReportDesign,
  saveProjectReportDesign,
  resetProjectReportDesign
} from "./demo-report-designer.js";
import {
  createDemoCsv,
  createDemoPdf,
  createDemoXlsx,
  downloadDemoExport,
  loadDemoExportLibraries
} from "./demo-export-engine.js";

const SECTIONS = window.SURVEI_CONFIG.projectSections.map(section => [
  section.path,
  section.label
]);

const CATEGORY_LABELS = {
  academic: "Akademik",
  business: "Bisnis",
  organization: "Organisasi"
};

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function routeFor(surveyId, section) {
  return `#/survei-saya/${encodeURIComponent(surveyId)}/${section}`;
}

function formatDate(value) {
  if (!value) return "Belum tersedia";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Belum tersedia" : date.toLocaleString("id-ID");
}

function statusText(project) {
  if (project.status === "closed") return "Ditutup";
  if (project.status === "archived") return "Arsip";
  if (project.status === "draft") return "Draft";
  if (project.status === "published") {
    if (project.hasDraftChanges === true) return "Aktif · Ada Perubahan Draft";
    if (project.hasDraftChanges === null) return "Aktif · Perubahan draft belum dapat dipastikan";
    return "Aktif";
  }
  return "Status belum dikenali";
}

function addField(parent, label, value) {
  const item = node("div", "project-workspace__field");
  item.append(node("span", "", label), node("strong", "", value));
  parent.appendChild(item);
}

function validResponseId(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

function csvFilename(project) {
  const identifier = String(project.id || "survei").slice(0, 8);
  return `respons-${identifier}.csv`;
}

export async function mountProjectWorkspace(root, surveyId, section) {
  let destroyed = false;
  let requestToken = 0;
  let builderHandle = null;
  let lastMessage = "";
  let responseRequestToken = 0;

  function destroyBuilder() {
    if (builderHandle) {
      builderHandle.destroy();
      builderHandle = null;
    }
  }

  function renderShell(project, activeSection) {
    root.replaceChildren();
    const heading = node("header", "project-workspace__heading");
    const back = node("a", "project-workspace__back", "← Survei Saya");
    back.href = "#/survei-saya";
    heading.appendChild(back);

    const titleRow = node("div", "project-workspace__title-row");
    const titleCopy = node("div");
    titleCopy.append(
      node("h1", "", project.title || "Survei tanpa judul"),
      node("p", "project-workspace__muted", [
        CATEGORY_LABELS[project.category] || "Kategori belum tersedia",
        `Status: ${statusText(project)}`
      ].join(" · "))
    );
    titleRow.appendChild(titleCopy);
    heading.appendChild(titleRow);

    const tabs = node("nav", "project-workspace__tabs");
    tabs.setAttribute("aria-label", "Bagian proyek survei");
    SECTIONS.forEach(([key, label]) => {
      const link = node("a", key === activeSection ? "is-active" : "", label);
      link.href = routeFor(project.id, key);
      if (key === activeSection) link.setAttribute("aria-current", "page");
      if (key === "analisis" && activeSection !== key) {
        link.classList.add("is-upcoming");
      }
      tabs.appendChild(link);
    });
    heading.appendChild(tabs);
    root.appendChild(heading);

    if (lastMessage) {
      root.appendChild(node("p", "project-workspace__notice", lastMessage));
      lastMessage = "";
    }

    const content = node("section", "project-workspace__content");
    content.setAttribute("aria-live", "polite");
    root.appendChild(content);
    return content;
  }

  function renderSummary(content, project, role, responseCount) {
    const card = node("section", "project-workspace__card");
    card.appendChild(node("h2", "", "Ringkasan proyek"));
    const fields = node("div", "project-workspace__fields");
    addField(fields, "Kategori", CATEGORY_LABELS[project.category] || "Belum tersedia");
    addField(fields, "Status publikasi", statusText(project));
    addField(fields, "Versi aktif", project.latestVersionNumber
      ? `Versi ${project.latestVersionNumber}`
      : project.status === "draft"
        ? "Belum dipublikasikan"
        : "Versi aktif belum tersedia");
    addField(fields, "Jumlah respons", responseCount === null
      ? "Tidak tersedia untuk peran akun ini"
      : String(responseCount));
    addField(fields, "Tanggal publikasi", formatDate(project.publishedAt));
    addField(fields, "Terakhir diperbarui", formatDate(project.updatedAt));
    card.appendChild(fields);

    const description = node("p", "project-workspace__description",
      project.description || "Belum ada deskripsi survei.");
    card.appendChild(description);

    if (project.status === "published" && project.hasDraftChanges === true) {
      card.appendChild(node("p", "project-workspace__notice",
        "Ada Perubahan Draft. Tautan publik masih menampilkan versi aktif sampai draft dipublikasikan."));
    } else if (project.status === "published" && project.hasDraftChanges === null) {
      card.appendChild(node("p", "project-workspace__notice is-warning",
        "Perubahan draft belum dapat dipastikan karena snapshot aktif tidak tersedia untuk dibandingkan."));
    } else if (project.status === "published" && project.hasDraftChanges === false) {
      card.appendChild(node("p", "project-workspace__notice",
        "Draft online sama dengan versi publikasi aktif."));
    }

    if (project.slug && project.status === "published") {
      const url = `${location.origin}/s/${encodeURIComponent(project.slug)}`;
      const publicLink = node("a", "project-workspace__public-link", url);
      publicLink.href = `/s/${encodeURIComponent(project.slug)}`;
      publicLink.target = "_blank";
      publicLink.rel = "noopener noreferrer";
      card.appendChild(publicLink);
    }
    content.appendChild(card);

    const actions = node("div", "project-workspace__actions");
    if (["owner", "admin", "editor"].includes(role)) {
      const edit = node("a", "projects-page__button", "Lanjutkan Membuat");
      edit.href = routeFor(project.id, "builder");
      actions.appendChild(edit);
    }
    if (project.status === "published" && project.slug) {
      const preview = node("a", "projects-page__button secondary", "Preview halaman responden");
      preview.href = `/s/${encodeURIComponent(project.slug)}`;
      preview.target = "_blank";
      preview.rel = "noopener noreferrer";
      actions.appendChild(preview);

      const share = node("a", "projects-page__button secondary", "Bagikan Survei");
      share.href = `https://wa.me/?text=${encodeURIComponent(`${project.title} ${location.origin}/s/${project.slug}`)}`;
      share.target = "_blank";
      share.rel = "noopener noreferrer";
      actions.appendChild(share);
    } else if (["owner", "admin", "editor"].includes(role)) {
      const previewDraft = node("a", "projects-page__button secondary", "Buka Builder untuk Preview");
      previewDraft.href = routeFor(project.id, "builder");
      actions.appendChild(previewDraft);
    }
    const publication = node("a", "projects-page__button secondary", "Lihat Publikasi");
    publication.href = routeFor(project.id, "publikasi");
    actions.appendChild(publication);
    if (["owner", "admin", "analyst"].includes(role)) {
      const responses = node("a", "projects-page__button secondary", "Lihat Respons");
      responses.href = routeFor(project.id, "respons");
      actions.appendChild(responses);
    }
    content.appendChild(actions);
  }

  function renderPublication(content, project, role, busy) {
    const card = node("section", "project-workspace__card");
    card.appendChild(node("h2", "", "Publikasi"));
    const fields = node("div", "project-workspace__fields");
    addField(fields, "Status", statusText(project));
    addField(fields, "Versi aktif", project.latestVersionNumber
      ? `Versi ${project.latestVersionNumber}`
      : project.status === "draft"
        ? "Belum dipublikasikan"
        : "Versi aktif belum tersedia");
    addField(fields, "Tanggal publikasi", formatDate(project.publishedAt));
    card.appendChild(fields);

    if (project.slug && project.status === "published") {
      const url = `${location.origin}/s/${encodeURIComponent(project.slug)}`;
      const urlLabel = node("label", "project-workspace__url-label", "Tautan survei publik");
      const urlInput = node("input", "project-workspace__url");
      urlInput.type = "url";
      urlInput.readOnly = true;
      urlInput.value = url;
      urlLabel.appendChild(urlInput);
      card.appendChild(urlLabel);

      const shareActions = node("div", "project-workspace__actions");
      const copy = node("button", "projects-page__button secondary", "Salin link");
      copy.type = "button";
      copy.addEventListener("click", async () => {
        try {
          if (!navigator.clipboard?.writeText) {
            throw new Error("Fitur salin otomatis tidak tersedia. Pilih dan salin tautan di atas.");
          }
          await navigator.clipboard.writeText(url);
          lastMessage = "Link survei berhasil disalin.";
          await setRoute(project.id, "publikasi");
        } catch (error) {
          lastMessage = error.message || "Link gagal disalin.";
          await setRoute(project.id, "publikasi");
        }
      });
      const whatsapp = node("a", "projects-page__button secondary", "Bagikan WhatsApp");
      whatsapp.href = `https://wa.me/?text=${encodeURIComponent(`${project.title} ${url}`)}`;
      whatsapp.target = "_blank";
      whatsapp.rel = "noopener noreferrer";
      const preview = node("a", "projects-page__button secondary", "Preview halaman responden");
      preview.href = `/s/${encodeURIComponent(project.slug)}`;
      preview.target = "_blank";
      preview.rel = "noopener noreferrer";
      shareActions.append(copy, whatsapp, preview);
      card.appendChild(shareActions);
    } else {
      card.appendChild(node("p", "project-workspace__muted",
        project.status === "closed"
          ? "Survei ditutup. Tautan publik tidak menerima respons baru."
          : "Survei belum memiliki publikasi aktif."));
    }

    if (project.status === "published" && project.hasDraftChanges === true) {
      card.appendChild(node("p", "project-workspace__notice",
        "Draft online berbeda dari versi aktif. Menerbitkan akan membuat versi baru."));
    } else if (project.status === "published" && project.hasDraftChanges === null) {
      card.appendChild(node("p", "project-workspace__notice is-warning",
        "Status perubahan draft belum dapat dipastikan. Muat ulang sebelum menerbitkan."));
    }

    const canPublish = ["owner", "admin"].includes(role) &&
      ["draft", "published"].includes(project.status) &&
      (project.status === "draft" || project.hasDraftChanges === true);
    if (canPublish && Array.isArray(project.draftConfig?.questions) &&
        project.draftConfig.questions.length > 0) {
      const publish = node("button", "projects-page__button",
        busy ? "Menerbitkan…" : project.status === "published"
          ? "Publikasikan Versi Baru"
          : "Publikasikan");
      publish.type = "button";
      publish.disabled = busy;
      publish.addEventListener("click", () => void publishDraft(project));
      card.appendChild(publish);
    } else if (project.status === "draft" && !project.draftConfig?.questions?.length) {
      card.appendChild(node("p", "project-workspace__muted",
        "Tambahkan minimal satu pertanyaan di Builder sebelum mempublikasikan."));
    } else if (!["owner", "admin"].includes(role) && project.status !== "closed") {
      card.appendChild(node("p", "project-workspace__muted",
        "Hanya pemilik atau admin organisasi yang dapat mempublikasikan survei."));
    } else if (project.status === "published" && project.hasDraftChanges === false) {
      card.appendChild(node("p", "project-workspace__muted",
        "Draft online sama dengan versi aktif; tidak ada versi baru untuk diterbitkan."));
    }

    content.appendChild(card);
    const history = node("section", "project-workspace__card");
    history.appendChild(node("h2", "", "Riwayat publikasi"));
    if (!project.versions.length) {
      history.appendChild(node("p", "project-workspace__muted", "Belum ada riwayat publikasi."));
    } else {
      const list = node("ol", "project-workspace__versions");
      project.versions.slice().reverse().forEach(version => {
        const item = node("li", "project-workspace__version");
        const isActive = version.id === project.latestPublishedVersionId;
        item.append(
          node("strong", "", `Versi ${version.versionNumber}${isActive ? " · Aktif" : ""}`),
          node("span", "", formatDate(version.publishedAt)),
          node("small", "", `${Array.isArray(version.snapshot?.questions)
            ? version.snapshot.questions.length
            : 0} pertanyaan`)
        );
        list.appendChild(item);
      });
      history.appendChild(list);
    }
    content.appendChild(history);
    content.appendChild(node("p", "project-workspace__muted",
      "Tutup dan buka kembali belum tersedia melalui backend aktif; tidak ada aksi status semu."));
  }

  async function publishDraft(project) {
    if (!["owner", "admin"].includes(currentRole)) return;
    if (!window.SurveiRenderer || !OnlineApi.isConfigured()) {
      lastMessage = "Validasi survei tidak tersedia. Coba muat ulang halaman.";
      await setRoute(project.id, "publikasi");
      return;
    }
    if (!Array.isArray(project.draftConfig.questions) || !project.draftConfig.questions.length) {
      lastMessage = "Tambahkan minimal satu pertanyaan sebelum mempublikasikan.";
      await setRoute(project.id, "publikasi");
      return;
    }
    try {
      window.SurveiRenderer.validate(project.draftConfig);
      if (!window.confirm(
        "Publikasikan draft online sebagai versi baru? Tautan publik akan menampilkan versi ini. Responden yang masih membuka versi lama mungkin tidak dapat mengirim jawaban."
      )) return;
      isPublishing = true;
      await setRoute(project.id, "publikasi");
      await OnlineApi.publishSurvey(project.draftConfig, project.organizationId);
      lastMessage = "Publikasi berhasil diperbarui.";
    } catch (error) {
      lastMessage = `Publikasi gagal: ${OnlineApi.authMessage(error, "general")}`;
    } finally {
      isPublishing = false;
      await setRoute(project.id, "publikasi");
    }
  }

  function renderProductionReport(content, role, project) {
    const card = node("section", "project-workspace__card project-workspace__report");
    card.append(
      node("h2", "", "Laporan survei"),
      node("p", "project-workspace__muted",
        "Laporan dibentuk dari respons nyata versi publikasi aktif. Data demo tidak dimuat.")
    );
    content.appendChild(card);

    if (!["owner", "admin", "analyst"].includes(role)) {
      card.appendChild(node("p", "project-workspace__notice is-warning",
        "Peran akun ini tidak memiliki akses untuk melihat respons dan menyusun laporan."));
      return;
    }

    const status = node("p", "project-workspace__notice");
    status.setAttribute("role", "status");
    card.appendChild(status);
    const preview = node("div", "project-workspace__report-preview");
    card.appendChild(preview);

    let report = null;
    let realResponses = [];
    let activeDesign = null;
    let loading = true;
    let designStatus = "Memuat";

    async function loadReport() {
      loading = true;
      designStatus = "Memuat";
      status.textContent = "Memuat desain dan respons produksi untuk versi aktif…";
      preview.replaceChildren();
      try {
        realResponses = await OnlineApi.listAllResponses(project.id);
        const activeResponses = realResponses.filter(response =>
          project.latestPublishedVersionId &&
          response.survey_version_id === project.latestPublishedVersionId
        );
        report = createProductionReportDocument(project, activeResponses);
        const templates = readDemoReportDesignTemplates();
        if (!activeDesign) {
          const projectDesign = readProjectReportDesign(project.id);
          const preferred = project.category === "academic"
            ? createAcademicDesign()
            : createProfessionalDesign();
          activeDesign = projectDesign || preferred;
          designStatus = projectDesign ? "Tersimpan lokal" : "Belum disimpan";
        }
        report = applyDemoReportDesign(report, activeDesign);
        status.textContent = report.status_message ||
          `${report.response_count} respons produksi digunakan pada versi aktif.`;
        status.className = report.response_count
          ? "project-workspace__notice"
          : "project-workspace__notice is-warning";
        renderReportPreview();
      } catch (error) {
        status.className = "project-workspace__notice is-error";
        status.textContent = `Laporan gagal dimuat. ${OnlineApi.authMessage(error, "general")}`;
      } finally {
        loading = false;
      }
    }

    function renderReportPreview() {
      preview.replaceChildren();
      if (!report) return;
      if (report.response_count === 0) {
        preview.appendChild(node("p", "project-workspace__muted",
          report.status_message || "Belum ada respons produksi yang cukup untuk menyusun laporan."));
        return;
      }

      const toolbar = node("div", "project-workspace__report-toolbar");
      const templateLabel = node("label", "project-workspace__report-field");
      templateLabel.appendChild(node("span", "", "Template"));
      const templateSelect = node("select");
      templateSelect.setAttribute("aria-label", "Pilih template laporan");
      readDemoReportDesignTemplates().forEach(template => {
        const option = node("option", "", template.name);
        option.value = template.id;
        option.selected = template.id === activeDesign.id;
        templateSelect.appendChild(option);
      });
      templateSelect.addEventListener("change", () => {
        const selected = readDemoReportDesignTemplates()
          .find(template => template.id === templateSelect.value);
        if (!selected) return;
        activeDesign = selected;
        report = applyDemoReportDesign(report, activeDesign);
        renderReportPreview();
      });
      templateLabel.appendChild(templateSelect);
      toolbar.appendChild(templateLabel);

      const exportActions = node("div", "project-workspace__report-actions");
      [["PDF", "pdf"], ["Excel", "xlsx"], ["CSV", "csv"], ["JSON", "json"]].forEach(([label, format]) => {
        const button = node("button", "projects-page__button", `Unduh ${label}`);
        button.type = "button";
        button.dataset.reportFormat = format;
        exportActions.appendChild(button);
      });
      toolbar.appendChild(exportActions);
      preview.appendChild(toolbar);

      const exportStatus = node("p", "project-workspace__muted");
      exportStatus.setAttribute("role", "status");
      const designStatusNode = node("p", "project-workspace__muted");
      designStatusNode.setAttribute("role", "status");
      const statusText = designStatus === "Memuat"
        ? "Memuat desain proyek…"
        : designStatus === "Tersimpan lokal"
          ? "Tersimpan lokal untuk proyek ini. Penyimpanan online belum tersedia."
          : designStatus === "Gagal menyimpan"
            ? "Gagal menyimpan desain lokal."
            : "Belum disimpan — menggunakan desain default.";
      designStatusNode.textContent = statusText;
      preview.appendChild(designStatusNode);
      preview.appendChild(exportStatus);

      const designer = node("section", "project-workspace__report-designer");
      designer.appendChild(node("h3", "", "Pengaturan Desain & Identitas"));
      const identityFields = [
        ["institutionName", "Nama institusi"],
        ["address", "Alamat"],
        ["website", "Website"],
        ["contact", "Kontak"],
        ["authorName", "Nama penyusun"],
        ["authorPosition", "Jabatan"]
      ];
      identityFields.forEach(([field, label]) => {
        const fieldLabel = node("label", "project-workspace__report-field");
        fieldLabel.appendChild(node("span", "", label));
        const input = node("input");
        input.value = activeDesign.identity[field] || "";
        input.addEventListener("input", () => {
          designStatus = "Belum disimpan";
          designStatusNode.textContent = "Ada perubahan belum disimpan.";
          activeDesign = {
            ...activeDesign,
            identity: { ...activeDesign.identity, [field]: input.value }
          };
          report = applyDemoReportDesign(report, activeDesign);
          renderCoverPreview();
        });
        fieldLabel.appendChild(input);
        designer.appendChild(fieldLabel);
      });
      const colors = [
        ["primaryColor", "Warna utama"],
        ["accentColor", "Warna aksen"]
      ];
      colors.forEach(([field, label]) => {
        const fieldLabel = node("label", "project-workspace__report-field");
        fieldLabel.appendChild(node("span", "", label));
        const input = node("input");
        input.type = "color";
        input.value = activeDesign.design[field];
        input.addEventListener("input", () => {
          designStatus = "Belum disimpan";
          designStatusNode.textContent = "Ada perubahan belum disimpan.";
          activeDesign = {
            ...activeDesign,
            design: { ...activeDesign.design, [field]: input.value }
          };
          report = applyDemoReportDesign(report, activeDesign);
          renderCoverPreview();
        });
        fieldLabel.appendChild(input);
        designer.appendChild(fieldLabel);
      });
      const logoLabel = node("label", "project-workspace__report-field");
      logoLabel.appendChild(node("span", "", "Logo"));
      const logoInput = node("input");
      logoInput.type = "file";
      logoInput.accept = "image/png,image/jpeg,image/svg+xml";
      logoInput.addEventListener("change", () => {
        const file = logoInput.files?.[0];
        if (!file || file.size > 2 * 1024 * 1024) return;
        const reader = new FileReader();
        reader.onload = () => {
          designStatus = "Belum disimpan";
          designStatusNode.textContent = "Ada perubahan belum disimpan.";
          activeDesign = {
            ...activeDesign,
            identity: { ...activeDesign.identity, logoUrl: String(reader.result || "") }
          };
          report = applyDemoReportDesign(report, activeDesign);
          renderCoverPreview();
        };
        reader.readAsDataURL(file);
      });
      logoLabel.appendChild(logoInput);
      designer.appendChild(logoLabel);

      const actions = node("div", "project-workspace__report-actions");
      const save = node("button", "projects-page__button", "Simpan Template");
      save.type = "button";
      save.addEventListener("click", () => {
        try {
          designStatus = "Memuat";
          designStatusNode.textContent = "Memuat penyimpanan desain proyek…";
          let custom = activeDesign;
          if (!custom.custom || String(custom.id).startsWith("builtin-")) {
            custom = {
              ...custom,
              id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              name: custom.name === "Survei App" ? "Template Institusi" : custom.name,
              custom: true
            };
          }
          activeDesign = saveDemoReportDesign(custom);
          activeDesign = saveProjectReportDesign(project.id, activeDesign);
          report = applyDemoReportDesign(report, activeDesign);
          designStatus = "Tersimpan lokal";
          designStatusNode.textContent = "Tersimpan lokal untuk proyek ini. Penyimpanan online belum tersedia.";
          exportStatus.textContent = "Template disimpan di browser lokal.";
        } catch (error) {
          designStatus = "Gagal menyimpan";
          designStatusNode.textContent = "Gagal menyimpan desain lokal.";
          exportStatus.textContent = `Template gagal disimpan. ${error.message}`;
        }
      });
      const duplicate = node("button", "projects-page__button secondary", "Duplikasi");
      duplicate.type = "button";
      duplicate.addEventListener("click", () => {
        try {
          activeDesign = saveDemoReportDesign(duplicateDemoReportDesign(activeDesign));
          activeDesign = saveProjectReportDesign(project.id, activeDesign);
          report = applyDemoReportDesign(report, activeDesign);
          designStatus = "Tersimpan lokal";
          designStatusNode.textContent = "Duplikat tersimpan lokal untuk proyek ini. Penyimpanan online belum tersedia.";
          exportStatus.textContent = "Template duplikat tersimpan.";
        } catch (error) {
          designStatus = "Gagal menyimpan";
          designStatusNode.textContent = "Gagal menyimpan duplikat desain lokal.";
          exportStatus.textContent = `Duplikasi gagal. ${error.message}`;
        }
      });
      const reset = node("button", "projects-page__button secondary", "Kembalikan Default");
      reset.type = "button";
      reset.addEventListener("click", () => {
        if (!window.confirm("Kembalikan desain laporan proyek ini ke default? Desain lokal proyek akan dihapus.")) return;
        resetProjectReportDesign(project.id);
        const preferred = project.category === "academic"
          ? createAcademicDesign()
          : createProfessionalDesign();
        activeDesign = resetDemoReportDesign(preferred.id);
        report = applyDemoReportDesign(report, activeDesign);
        designStatus = "Belum disimpan";
        designStatusNode.textContent = "Desain proyek dikembalikan ke default. Penyimpanan online belum tersedia.";
        exportStatus.textContent = "Desain default diterapkan.";
        renderReportPreview();
      });
      const remove = node("button", "projects-page__button secondary", "Hapus Desain Proyek");
      remove.type = "button";
      remove.addEventListener("click", () => {
        if (!window.confirm("Hapus desain laporan khusus proyek ini?")) return;
        try {
          resetProjectReportDesign(project.id);
          const preferred = project.category === "academic"
            ? createAcademicDesign()
            : createProfessionalDesign();
          activeDesign = preferred;
          report = applyDemoReportDesign(report, activeDesign);
          designStatus = "Belum disimpan";
          designStatusNode.textContent = "Desain khusus proyek dihapus. Menggunakan desain default.";
          exportStatus.textContent = "Desain khusus proyek dihapus.";
          renderReportPreview();
        } catch (error) {
          designStatus = "Gagal menyimpan";
          designStatusNode.textContent = "Gagal menghapus desain lokal proyek.";
          exportStatus.textContent = `Penghapusan gagal. ${error.message}`;
        }
      });
      actions.append(save, duplicate, reset, remove);
      designer.appendChild(actions);
      preview.appendChild(designer);

      const reportCover = node("section", "project-workspace__report-cover");
      reportCover.dataset.reportCover = "true";
      preview.appendChild(reportCover);

      const reportBody = node("div", "project-workspace__report-body");
      preview.appendChild(reportBody);
      renderCoverPreview();
      renderReportBody(reportBody);

      exportActions.querySelectorAll("[data-report-format]").forEach(button => {
        button.addEventListener("click", () => void exportProductionReport(
          button.dataset.reportFormat,
          exportStatus,
          exportActions
        ));
      });
    }

    function renderCoverPreview() {
      const reportCover = preview.querySelector("[data-report-cover]");
      if (!reportCover || !report) return;
      reportCover.replaceChildren();
      reportCover.style.borderTop = `8px solid ${activeDesign.design.primaryColor}`;
      if (activeDesign.identity.logoUrl) {
        const logo = node("img", "project-workspace__report-logo");
        logo.src = activeDesign.identity.logoUrl;
        logo.alt = "";
        reportCover.appendChild(logo);
      }
      reportCover.append(
        node("h2", "", report.title),
        node("p", "", activeDesign.identity.institutionName || "Survei App"),
        node("p", "", `${report.response_count} respons produksi · Versi aktif`)
      );
      if (activeDesign.identity.authorName) {
        reportCover.appendChild(node("p", "", `${activeDesign.identity.authorName}${activeDesign.identity.authorPosition ? ` — ${activeDesign.identity.authorPosition}` : ""}`));
      }
      reportCover.appendChild(node("p", "project-workspace__muted",
        report.presentation.disclaimer));
    }

    function renderReportBody(reportBody) {
      reportBody.replaceChildren();
      report.sections.forEach(section => {
        const block = node("section", "project-workspace__report-section");
        block.appendChild(node("h3", "", section.title));
        block.appendChild(node("p", "project-workspace__muted", section.disclaimer));
        if (section.id === "methodology") {
          const fields = node("div", "project-workspace__fields");
          addField(fields, "Respons", String(section.content.respondent_count));
          addField(fields, "Snapshot", section.content.master_snapshot_version_id);
          addField(fields, "Versi", String(section.content.master_snapshot_version));
          block.appendChild(fields);
        } else if (section.id === "results") {
          section.content.statistics.forEach(question => {
            block.appendChild(node("h4", "", question.title));
            if (question.distribution?.length) {
              const table = node("table", "project-workspace__report-table");
              table.appendChild(node("caption", "", `${question.title} · Data produksi`));
              const thead = node("thead");
              const hr = node("tr");
              hr.append(node("th", "", "Nilai"), node("th", "", "Jumlah"), node("th", "", "Persentase"));
              thead.appendChild(hr);
              table.appendChild(thead);
              const tbody = node("tbody");
              question.distribution.forEach(item => {
                const tr = node("tr");
                tr.append(node("td", "", String(item.value)), node("td", "", String(item.count)), node("td", "", `${item.percentage}%`));
                tbody.appendChild(tr);
              });
              table.appendChild(tbody);
              block.appendChild(table);
            } else {
              block.appendChild(node("p", "project-workspace__muted",
                `${question.valid_response_count} jawaban tersedia; ringkasan tabel belum tersedia untuk tipe ini.`));
            }
          });
        } else if (section.id === "conclusion") {
          if (section.content.status === "available") {
            report.findings.forEach(item => block.appendChild(node("p", "", `• ${item.text}`)));
          } else {
            block.appendChild(node("p", "project-workspace__muted",
              "Kesimpulan belum dapat disusun karena data belum cukup."));
          }
        } else if (section.id === "recommendations") {
          block.appendChild(node("p", "project-workspace__muted",
            section.content.message));
        } else if (section.id === "limitations") {
          section.content.items.forEach(item => block.appendChild(node("p", "", `• ${item}`)));
        } else if (section.id === "appendices") {
          block.appendChild(node("p", "", `Master/Snapshot: ${section.content.master_template_id} / ${section.content.master_snapshot_version_id}`));
          section.content.questions.forEach((question, index) =>
            block.appendChild(node("p", "", `${index + 1}. ${question.title} (${question.type})`)));
        }
        reportBody.appendChild(block);
      });
    }

    async function exportProductionReport(format, exportStatus, exportActions) {
      if (loading || !report) return;
      const buttons = Array.from(exportActions.querySelectorAll("button"));
      buttons.forEach(button => { button.disabled = true; });
      try {
        const scenario = {
          ...project,
          realResponses: realResponses.filter(response =>
            response.survey_version_id === project.latestPublishedVersionId
          )
        };
        const analysis = {
          response_count: report.response_count,
          questions: report.question_statistics
        };
        let result;
        if (format === "json") {
          const payload = {
            ...report,
            designer: activeDesign,
            disclaimer: report.presentation.disclaimer,
            badge: report.presentation.badge
          };
          const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
          const url = URL.createObjectURL(blob);
          const anchor = node("a");
          anchor.href = url;
          anchor.download = `${report.report_id}.json`;
          document.body.appendChild(anchor);
          anchor.click();
          anchor.remove();
          window.setTimeout(() => URL.revokeObjectURL(url), 1000);
          exportStatus.textContent = "Laporan JSON berhasil diunduh.";
          return;
        }
        if (format === "csv") {
          result = createDemoCsv(report, scenario, analysis);
        } else if (format === "xlsx") {
          const libraries = await loadDemoExportLibraries();
          result = await createDemoXlsx(report, scenario, analysis, { ExcelJS: libraries.ExcelJS });
        } else if (format === "pdf") {
          const libraries = await loadDemoExportLibraries();
          result = await createDemoPdf(report, scenario, analysis, { jsPDF: libraries.jsPDF });
        } else {
          throw new TypeError(`Format laporan tidak dikenal: ${format}.`);
        }
        const filename = downloadDemoExport(result);
        exportStatus.textContent = `Laporan ${filename} berhasil diunduh.`;
      } catch (error) {
        exportStatus.textContent = `Ekspor gagal. ${error.message || "Library atau browser tidak mendukung ekspor."}`;
      } finally {
        buttons.forEach(button => { button.disabled = false; });
      }
    }

    void loadReport();
  }

  function renderResponses(content, role, project) {
    const card = node("section", "project-workspace__card project-workspace__responses");
    const heading = node("div", "project-workspace__responses-heading");
    heading.append(
      node("h2", "", "Respons tersimpan"),
      node("p", "project-workspace__muted", "Data dimuat dari respons online yang tersimpan.")
    );
    card.appendChild(heading);
    if (!["owner", "admin", "analyst"].includes(role)) {
      card.appendChild(node("p", "project-workspace__notice is-warning",
        "Peran akun ini tidak memiliki akses untuk melihat respons."));
      content.appendChild(card);
      return;
    }

    let offset = 0;
    let selectedId = "";
    let currentItems = [];
    let hasMore = false;
    let totalCount = null;
    let activeFilters = { fromDate: "", toDate: "", responseId: "" };
    let loading = false;
    let error = "";
    let exportBusy = false;
    const pageSize = 20;

    const count = node("p", "project-workspace__response-count", "Memuat jumlah respons…");
    const form = node("form", "project-workspace__response-filters");
    const fromLabel = node("label", "", "Dari tanggal");
    const fromInput = node("input");
    fromInput.type = "date";
    fromInput.name = "fromDate";
    fromLabel.appendChild(fromInput);
    const toLabel = node("label", "", "Sampai tanggal");
    const toInput = node("input");
    toInput.type = "date";
    toInput.name = "toDate";
    toLabel.appendChild(toInput);
    const searchLabel = node("label", "", "Cari ID respons lengkap");
    const searchInput = node("input");
    searchInput.type = "text";
    searchInput.name = "responseId";
    searchInput.autocomplete = "off";
    searchInput.placeholder = "UUID respons";
    searchLabel.appendChild(searchInput);
    const filterActions = node("div", "project-workspace__response-filter-actions");
    const apply = node("button", "projects-page__button", "Terapkan filter");
    apply.type = "submit";
    const clear = node("button", "projects-page__button secondary", "Hapus filter");
    clear.type = "button";
    filterActions.append(apply, clear);
    form.append(fromLabel, toLabel, searchLabel, filterActions);
    card.append(count, form);

    const status = node("p", "project-workspace__notice project-workspace__response-status");
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    const list = node("div", "project-workspace__response-list");
    const detail = node("section", "project-workspace__response-detail");
    const pagination = node("div", "project-workspace__response-pagination");
    const previous = node("button", "projects-page__button secondary", "Sebelumnya");
    previous.type = "button";
    const pageLabel = node("span", "", "");
    const next = node("button", "projects-page__button secondary", "Berikutnya");
    next.type = "button";
    pagination.append(previous, pageLabel, next);
    const exportButton = node("button", "projects-page__button secondary", "Ekspor CSV");
    exportButton.type = "button";
    const exportStatus = node("p", "project-workspace__muted");
    card.append(status, list, pagination, exportButton, exportStatus, detail);
    content.appendChild(card);

    function renderDetail() {
      detail.replaceChildren();
      const selected = currentItems.find(item => item.id === selectedId);
      if (!selected) return;
      const detailCard = node("div", "project-workspace__response-detail-card");
      detailCard.appendChild(node("h3", "", "Detail respons"));
      const meta = node("div", "project-workspace__response-meta");
      addField(meta, "ID respons", selected.id);
      addField(meta, "Waktu pengiriman", formatDate(selected.submitted_at));
      addField(meta, "Versi survei", selected.version_number
        ? `Versi ${selected.version_number}`
        : "Versi tidak tersedia");
      detailCard.appendChild(meta);
      const answers = node("dl", "project-workspace__response-answers");
      responseDetailRows(selected).forEach(item => {
        answers.append(node("dt", "", item.label), node("dd", "", item.value));
      });
      detailCard.appendChild(answers);
      detail.appendChild(detailCard);
    }

    function renderState() {
      const visibleItems = currentItems.filter(item => matchesResponseFilters(item, activeFilters));
      const state = responseViewState({ loading, error, items: visibleItems });
      status.className = "project-workspace__notice project-workspace__response-status";
      list.replaceChildren();
      detail.replaceChildren();
      pagination.hidden = state !== "ready";
      if (state === "loading") {
        status.textContent = "Memuat respons tersimpan…";
        return;
      }
      if (state === "error") {
        status.classList.add("is-error");
        status.textContent = `Respons gagal dimuat. ${error}`;
        const retry = node("button", "projects-page__button secondary", "Coba lagi");
        retry.type = "button";
        retry.addEventListener("click", () => void loadPage());
        status.appendChild(retry);
        return;
      }
      if (state === "empty") {
        status.textContent = totalCount === 0 && !activeFilters.fromDate &&
          !activeFilters.toDate && !activeFilters.responseId
          ? "Belum ada respons tersimpan untuk survei ini."
          : "Tidak ada respons yang cocok dengan filter ini.";
        return;
      }
      status.textContent = `Menampilkan ${visibleItems.length} respons terbaru pada halaman ini.`;
      visibleItems.forEach(response => {
        const item = node("article", "project-workspace__response-item");
        const button = node("button", "project-workspace__response-select");
        button.type = "button";
        button.setAttribute("aria-pressed", String(selectedId === response.id));
        button.append(
          node("strong", "", `ID ${response.id}`),
          node("span", "", formatDate(response.submitted_at)),
          node("span", "", response.version_number
            ? `Versi ${response.version_number}`
            : "Versi tidak tersedia")
        );
        button.addEventListener("click", () => {
          selectedId = response.id;
          renderState();
        });
        item.appendChild(button);
        list.appendChild(item);
      });
      pageLabel.textContent = `Halaman ${Math.floor(offset / pageSize) + 1}`;
      previous.disabled = offset === 0 || loading;
      next.disabled = !hasMore || loading;
      renderDetail();
    }

    async function loadPage() {
      const token = ++responseRequestToken;
      loading = true;
      error = "";
      renderState();
      try {
        const [countResult, page] = await Promise.all([
          OnlineApi.countResponses(project.id),
          OnlineApi.listResponsesPage(project.id, {
            ...activeFilters,
            offset,
            pageSize
          })
        ]);
        if (destroyed || !root.contains(content) || token !== responseRequestToken) return;
        totalCount = countResult;
        currentItems = page.items;
        hasMore = page.hasMore;
        selectedId = currentItems.some(item => item.id === selectedId) ? selectedId : "";
        count.textContent = `${totalCount} respons tersimpan`;
      } catch (loadError) {
        if (destroyed || !root.contains(content) || token !== responseRequestToken) return;
        currentItems = [];
        hasMore = false;
        count.textContent = "Jumlah respons tidak tersedia";
        error = OnlineApi.authMessage(loadError, "general");
      } finally {
        if (!destroyed && root.contains(content) && token === responseRequestToken) {
          loading = false;
          renderState();
        }
      }
    }

    form.addEventListener("submit", event => {
      event.preventDefault();
      const responseId = searchInput.value.trim();
      if (responseId && !validResponseId(responseId)) {
        error = "Masukkan UUID respons lengkap untuk pencarian.";
        loading = false;
        renderState();
        return;
      }
      if (fromInput.value && toInput.value && fromInput.value > toInput.value) {
        error = "Tanggal mulai tidak boleh setelah tanggal akhir.";
        loading = false;
        renderState();
        return;
      }
      activeFilters = {
        fromDate: fromInput.value,
        toDate: toInput.value,
        responseId
      };
      offset = 0;
      selectedId = "";
      void loadPage();
    });
    clear.addEventListener("click", () => {
      form.reset();
      activeFilters = { fromDate: "", toDate: "", responseId: "" };
      offset = 0;
      selectedId = "";
      void loadPage();
    });
    previous.addEventListener("click", () => {
      if (offset >= pageSize) {
        offset -= pageSize;
        selectedId = "";
        void loadPage();
      }
    });
    next.addEventListener("click", () => {
      if (hasMore) {
        offset += pageSize;
        selectedId = "";
        void loadPage();
      }
    });
    exportButton.addEventListener("click", async () => {
      if (exportBusy) return;
      exportBusy = true;
      exportButton.disabled = true;
      exportStatus.textContent = "Menyiapkan ekspor dari data online…";
      try {
        const rows = await OnlineApi.listAllResponses(project.id, activeFilters);
        const csv = buildResponsesCsv(rows);
        const file = new Blob([csv], { type: "text/csv;charset=utf-8" });
        const url = URL.createObjectURL(file);
        const link = node("a");
        link.href = url;
        link.download = csvFilename(project);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        exportStatus.textContent = `${rows.length} respons online diekspor.`;
      } catch (exportError) {
        exportStatus.textContent = `Ekspor gagal. ${OnlineApi.authMessage(exportError, "general")}`;
      } finally {
        exportBusy = false;
        exportButton.disabled = false;
      }
    });
    void loadPage();
  }

  let currentRole = "";
  let isPublishing = false;

  async function setRoute(nextSurveyId, nextSection) {
    if (destroyed) return;
    const token = ++requestToken;
    let loginRequired = false;
    destroyBuilder();
    surveyId = nextSurveyId;
    section = SECTIONS.some(([key]) => key === nextSection) ? nextSection : "ringkasan";
    root.replaceChildren(node("p", "project-workspace__loading", "Memuat proyek survei…"));

    try {
      const user = await OnlineApi.getUser();
      if (!user) {
        loginRequired = true;
        throw new Error("Masuk untuk membuka workspace proyek.");
      }
      const organizations = await OnlineApi.listOrganizations();
      const project = await OnlineApi.getSurveyWorkspace(surveyId);
      if (token !== requestToken || destroyed) return;
      const organization = organizations.find(item => item.id === project.organizationId);
      if (!organization) throw new Error("Organisasi proyek tidak tersedia untuk akun ini.");
      currentRole = organization.role;

      let responseCount = null;
      if (section === "ringkasan" && ["owner", "admin", "analyst"].includes(currentRole)) {
        responseCount = await OnlineApi.countResponses(project.id);
      }
      if (token !== requestToken || destroyed) return;

      const content = renderShell(project, section);
      if (section === "ringkasan") {
        renderSummary(content, project, currentRole, responseCount);
      } else if (section === "publikasi") {
        renderPublication(content, project, currentRole, isPublishing);
      } else if (section === "respons") {
        renderResponses(content, currentRole, project);
      } else if (section === "laporan") {
        renderProductionReport(content, currentRole, project);
      } else if (section === "builder") {
        if (!["owner", "admin", "editor"].includes(currentRole)) {
          content.appendChild(node("p", "project-workspace__notice is-warning",
            "Peran akun ini hanya dapat melihat proyek, bukan mengedit Builder."));
        } else {
          const builderRoot = node("div", "project-workspace__builder");
          content.appendChild(builderRoot);
          const builderModule = await import("./builder.js");
          if (token !== requestToken || destroyed) return;
          const handle = await builderModule.mount(builderRoot);
          if (token !== requestToken || destroyed) {
            handle.destroy();
            return;
          }
          builderHandle = handle;
          await handle.openOnlineSurvey(project);
        }
      } else {
        const card = node("section", "project-workspace__card");
        card.appendChild(node("h2", "", "Analisis"));
        card.appendChild(node("p", "project-workspace__muted",
          "Analisis survei belum tersedia. Fitur ini akan dikembangkan pada tahap berikutnya."));
        content.appendChild(card);
      }
    } catch (error) {
      if (token !== requestToken || destroyed) return;
      root.replaceChildren();
      const card = node("section", "project-workspace__card");
      card.append(
        node("h1", "", "Workspace proyek tidak dapat dibuka"),
        node("p", loginRequired ? "project-workspace__notice" : "project-workspace__notice is-error",
          loginRequired ? error.message : OnlineApi.authMessage(error, "general"))
      );
      if (loginRequired) {
        const account = node("a", "projects-page__button", "Masuk ke Akun Saya");
        account.href = "#/akun";
        card.appendChild(account);
      }
      const back = node("a", "projects-page__button secondary", "Kembali ke Survei Saya");
      back.href = "#/survei-saya";
      card.appendChild(back);
      root.appendChild(card);
    }
  }

  await setRoute(surveyId, section);
  return {
    setRoute,
    suspend() {
      requestToken += 1;
      destroyBuilder();
    },
    destroy() {
      destroyed = true;
      requestToken += 1;
      destroyBuilder();
      root.replaceChildren();
    }
  };
}
