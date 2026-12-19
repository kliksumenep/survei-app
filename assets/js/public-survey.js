import "../../shared/survei-renderer.js";
import { OnlineApi } from "./online-api.js";

function addText(parent, tag, className, value) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = value == null ? "" : String(value);
  parent.appendChild(element);
  return element;
}

function setMeta(property, content) {
  if (!content) return;
  let meta = document.head.querySelector(`meta[property="${property}"]`);
  if (!meta) {
    meta = document.createElement("meta");
    meta.setAttribute("property", property);
    document.head.appendChild(meta);
  }
  meta.setAttribute("content", content);
}

export async function mountPublicSurvey(root, slug) {
  root.replaceChildren();
  root.hidden = false;
  root.setAttribute("aria-live", "polite");
  addText(root, "p", "public-survey__loading", "Memuat survei…");

  let published;
  try {
    published = await OnlineApi.getPublicSurvey(slug);
  } catch (error) {
    throw new Error(OnlineApi.publicSurveyErrorMessage(error, "load"));
  }
  if (!published || !published.config || typeof published.versionId !== "string") {
    throw new Error("Survei belum dapat ditampilkan karena data publikasinya tidak valid.");
  }
  const config = published.config;
  try {
    window.SurveiRenderer.validate(config);
  } catch {
    throw new Error("Survei belum dapat ditampilkan karena konfigurasi publikasinya belum valid.");
  }
  const bannerUrl = config.assets.bannerImageUrl || config.assets.bannerImage;
  document.title = `${config.survey.title} — Survei App`;
  setMeta("og:title", config.openGraph.title || config.survey.title);
  setMeta("og:description", config.openGraph.description || config.survey.description);
  setMeta("og:image", config.openGraph.image || bannerUrl);

  const page = document.createElement("div");
  page.className = "public-survey";
  const header = document.createElement("header");
  header.className = "public-survey__header";
  const mark = addText(header, "span", "public-survey__mark", "SA");
  mark.setAttribute("aria-label", "Survei App");
  const headerCopy = document.createElement("div");
  addText(headerCopy, "strong", "", "Survei App");
  addText(headerCopy, "small", "", "Formulir responden");
  header.appendChild(headerCopy);
  page.appendChild(header);

  const content = document.createElement("main");
  content.className = "public-survey__content";
  if (bannerUrl) {
    const banner = document.createElement("img");
    banner.className = "public-survey__banner";
    banner.src = bannerUrl;
    banner.alt = "Banner survei";
    content.appendChild(banner);
  }
  const organizer = document.createElement("section");
  organizer.className = "public-survey__organizer";
  if (config.assets.organizerLogo) {
    const logo = document.createElement("img");
    logo.className = "public-survey__logo";
    logo.src = config.assets.organizerLogo;
    logo.alt = `Logo ${config.organizer.name}`;
    organizer.appendChild(logo);
  }
  const organizerText = document.createElement("div");
  addText(organizerText, "strong", "", config.organizer.name);
  addText(organizerText, "small", "", config.organizer.category);
  organizer.appendChild(organizerText);
  content.appendChild(organizer);

  if (config.questions.some(question =>
    question.type === "datetimeupload" &&
    (question.typeSettings?.datetimeupload?.allowUpload ?? true)
  )) {
    addText(content, "p", "public-survey__notice", "Unggah berkas belum diaktifkan. Kolom tanggal dan waktu tetap dapat diisi.");
  }
  const rendererRoot = document.createElement("div");
  content.appendChild(rendererRoot);
  page.appendChild(content);
  root.replaceChildren(page);

  const handle = window.SurveiRenderer.mount(rendererRoot, config, {
    disableFileUploads: true,
    onSubmit: answers => OnlineApi.submitResponse(slug, published.versionId, answers)
  });

  return {
    destroy() {
      handle.destroy();
      root.replaceChildren();
    }
  };
}
