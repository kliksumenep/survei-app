import "../../shared/survei-renderer.js";

const SESSION_KEY = "survei-app:supabase-session:v1";
const SCHEMA = "survei";
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMAIL_INVALID = "Format email belum benar. Periksa kembali alamat email Anda.";
const LOGIN_FAILED = "Email atau kata sandi tidak sesuai. Periksa kembali dan coba lagi.";
const EMAIL_REGISTERED = "Email ini sudah terdaftar. Silakan masuk atau gunakan fitur Lupa Kata Sandi.";
const PASSWORD_INVALID = "Kata sandi belum memenuhi ketentuan keamanan.";
const NETWORK_ERROR = "Koneksi bermasalah. Periksa internet Anda dan coba kembali.";
const SESSION_EXPIRED = "Sesi Anda telah berakhir. Silakan masuk kembali.";
const SUPER_ADMIN_RPC_UNAVAILABLE =
  "Verifikasi Super Admin tidak tersedia: layanan tidak menemukan RPC is_survey_super_admin pada schema survei. Periksa fungsi RPC dan paparan schema Supabase. Akses Control Center tetap dibatasi.";
const SURVEY_BANNER_BUCKET = "survey-banners";
const SURVEY_BANNER_CATEGORIES = ["academic", "business", "organization", "tourism", "event", "universal"];
const SURVEY_BANNER_MIME_TYPES = Object.freeze({
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif"
});
const SURVEY_BANNER_MAX_FILE_SIZE = 5 * 1024 * 1024;
const SURVEY_BANNER_SELECT = "id,name,category,description,image_path,image_url,source,owner_id,is_active,created_at,updated_at";

function settings() {
  const config = window.SURVEI_CONFIG?.supabase;
  const url = typeof config?.url === "string" ? config.url.replace(/\/+$/, "") : "";
  const publishableKey = typeof config?.publishableKey === "string" ? config.publishableKey.trim() : "";
  if (!url || !publishableKey) {
    throw new Error("Supabase belum dikonfigurasi. Isi URL dan publishable key di assets/js/config.js.");
  }
  if (!/^https:\/\/[^/]+$/i.test(url) && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(url)) {
    throw new Error("URL Supabase harus menggunakan HTTPS.");
  }
  return { url, publishableKey };
}

function sessionFromStorage() {
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    const session = JSON.parse(raw);
    if (!session || typeof session.access_token !== "string" ||
        typeof session.refresh_token !== "string" || !session.user ||
        typeof session.user.id !== "string" || typeof session.user.email !== "string") {
      throw new Error("Sesi login lokal tidak valid.");
    }
    return session;
  } catch (error) {
    localStorage.removeItem(SESSION_KEY);
    throw new Error("Sesi login lokal rusak. Silakan login kembali.", { cause: error });
  }
}

function storeSession(session) {
  if (!session || typeof session.access_token !== "string" ||
      typeof session.refresh_token !== "string" || !session.user ||
      typeof session.user.id !== "string" || typeof session.user.email !== "string") {
    throw new Error("Respons autentikasi tidak berisi sesi login yang valid.");
  }
  const metadata = session.user.user_metadata || {};
  const name = [metadata.full_name, metadata.name, metadata.display_name]
    .find(value => typeof value === "string" && value.trim());
  const normalized = {
    access_token: session.access_token,
    refresh_token: session.refresh_token,
    expires_at: Number(session.expires_at) ||
      Math.floor(Date.now() / 1000) + Number(session.expires_in || 3600),
    user: {
      id: session.user.id,
      email: session.user.email,
      ...(name ? { name: name.trim() } : {})
    }
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(normalized));
  return normalized;
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

async function responseBody(response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function errorMessage(payload, fallback) {
  if (payload && typeof payload === "object") {
    const message = payload.message || payload.msg || payload.error_description ||
      (payload.error && (payload.error.message || payload.error_description));
    if (typeof message === "string" && message.trim()) return message;
  }
  if (typeof payload === "string" && payload.trim()) return payload;
  return fallback;
}

async function send(path, options) {
  const { url, publishableKey } = settings();
  const request = options || {};
  const method = request.method || "GET";
  const headers = {
    apikey: publishableKey,
    Accept: "application/json"
  };
  const accessToken = request.accessToken || request.session?.access_token;
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  if (request.body !== undefined) headers["Content-Type"] = "application/json";
  if (request.rawBody !== undefined) headers["Content-Type"] = request.contentType || "application/octet-stream";
  if (request.profile) {
    headers["Accept-Profile"] = request.profile;
    if (method !== "GET" && method !== "HEAD") headers["Content-Profile"] = request.profile;
  }
  if (request.prefer) headers.Prefer = request.prefer;
  if (request.range) headers.Range = request.range;
  if (request.headers) Object.assign(headers, request.headers);

  const response = await fetch(url + path, {
    method,
    headers,
    body: request.rawBody !== undefined
      ? request.rawBody
      : request.body === undefined ? undefined : JSON.stringify(request.body)
  });
  const payload = await responseBody(response);
  if (!response.ok) {
    const error = new Error(errorMessage(payload, `Permintaan gagal (${response.status}).`));
    error.status = response.status;
    throw error;
  }
  if (request.includeCount) {
    const contentRange = response.headers?.get("content-range") || "";
    const match = contentRange.match(/\/(\d+)$/);
    if (!match) throw new Error("Server tidak mengirim jumlah respons yang valid.");
    return { data: payload, count: Number(match[1]) };
  }
  return payload;
}

function authPath(path, query) {
  const params = new URLSearchParams(query || {});
  const suffix = params.toString();
  return `/auth/v1/${path}${suffix ? `?${suffix}` : ""}`;
}

function redirectUrl() {
  return `${window.location.origin}/`;
}

async function authRequest(path, options) {
  const request = options || {};
  return send(authPath(path, request.query), {
    method: request.method || "POST",
    body: request.body,
    accessToken: request.accessToken
  });
}

async function currentSession() {
  const session = sessionFromStorage();
  if (!session) return null;
  if (Number(session.expires_at) > Math.floor(Date.now() / 1000) + 60) return session;

  try {
    const refreshed = await authRequest("token", {
      query: { grant_type: "refresh_token" },
      body: { refresh_token: session.refresh_token }
    });
    return storeSession(refreshed);
  } catch (error) {
    if (error.status && error.status < 500) {
      clearSession();
      throw new Error("Sesi login berakhir. Silakan login kembali.", { cause: error });
    }
    throw error;
  }
}

async function requireSession() {
  const session = await currentSession();
  if (!session) throw new Error("Login diperlukan untuk tindakan ini.");
  return session;
}

function restPath(table, query) {
  const params = new URLSearchParams(query);
  return `/rest/v1/${table}?${params.toString()}`;
}

async function selectRows(table, query, session) {
  const rows = await send(restPath(table, query), { profile: SCHEMA, session });
  if (!Array.isArray(rows)) throw new Error(`Respons tabel ${table} tidak valid.`);
  return rows;
}

async function rpc(name, payload, session) {
  return send(`/rest/v1/rpc/${name}`, {
    method: "POST",
    profile: SCHEMA,
    body: payload,
    session
  });
}

function requireUuid(value, label) {
  if (typeof value !== "string" || !UUID_PATTERN.test(value)) {
    throw new Error(`${label} harus berupa UUID yang valid.`);
  }
  return value;
}

function requireText(value, label) {
  if (typeof value !== "string" || !value.trim()) throw new Error(`${label} wajib diisi.`);
  return value.trim();
}

function requireEmail(value) {
  const email = requireText(value, "Email");
  if (!EMAIL_PATTERN.test(email)) throw new Error(EMAIL_INVALID);
  return email;
}

function authErrorMessage(error, flow) {
  const message = error && typeof error.message === "string" ? error.message.toLowerCase() : "";
  if (error?.code === "SUPER_ADMIN_RPC_UNAVAILABLE") return SUPER_ADMIN_RPC_UNAVAILABLE;
  if (/failed to fetch|network|load failed|fetch failed|internet/.test(message) ||
      error instanceof TypeError && !error.status) return NETWORK_ERROR;
  if (error && error.status >= 500) return NETWORK_ERROR;
  if (/refresh token|sesi login berakhir|sesi anda telah berakhir|expired session/.test(message)) {
    return SESSION_EXPIRED;
  }
  if (flow === "signin") return LOGIN_FAILED;
  if (/already registered|already exists|user exists|duplicate key|email.*registered/.test(message)) {
    return EMAIL_REGISTERED;
  }
  if (/invalid email|email.*(invalid|format)|email address/.test(message)) {
    return EMAIL_INVALID;
  }
  if (/password|weak|at least|minimum length|character/.test(message) &&
      (flow === "signup" || flow === "reset")) return PASSWORD_INVALID;
  if (flow === "recover") {
    return "Jika alamat tersebut terdaftar, petunjuk pengaturan ulang kata sandi akan dikirim ke email Anda.";
  }
  if (flow === "reset") {
    return "Tautan pengaturan ulang kata sandi tidak valid atau sudah kedaluwarsa. Minta tautan baru.";
  }
  return "Terjadi kendala pada layanan. Coba kembali beberapa saat lagi.";
}

async function surveyRowsById(surveyId, session) {
  return selectRows("surveys", {
    select: "id,public_slug,status,latest_published_version_id",
    id: `eq.${surveyId}`,
    limit: "1"
  }, session);
}

async function hasMasterTemplateAdminAccess(session) {
  const rows = await selectRows("master_template_admins", {
    select: "user_id",
    user_id: `eq.${session.user.id}`,
    limit: "1"
  }, session);
  return rows.some(row => row.user_id === session.user.id);
}

async function requireMasterTemplateAdminSession() {
  const session = await requireSession();
  if (!await hasMasterTemplateAdminAccess(session)) {
    const error = new Error("Akses Generator Master hanya untuk master admin.");
    error.status = 403;
    throw error;
  }
  return session;
}

async function hasSuperAdminAccess(session) {
  let result;
  try {
    result = await rpc("is_survey_super_admin", {}, session);
  } catch (error) {
    if (error?.status === 404) {
      const unavailable = new Error("RPC pemeriksaan Super Admin tidak ditemukan.");
      unavailable.status = 404;
      unavailable.code = "SUPER_ADMIN_RPC_UNAVAILABLE";
      throw unavailable;
    }
    throw error;
  }
  if (typeof result !== "boolean") {
    throw new Error("Respons pemeriksaan Super Admin dari server tidak valid.");
  }
  return result;
}

async function requireSuperAdminSession() {
  const session = await requireSession();
  if (!await hasSuperAdminAccess(session)) {
    const error = new Error("Akses Pengaturan Master Admin hanya untuk Super Admin.");
    error.status = 403;
    throw error;
  }
  return session;
}

function notifyAuthChanged() {
  if (typeof window !== "undefined" && typeof window.dispatchEvent === "function" &&
      typeof CustomEvent === "function") {
    window.dispatchEvent(new CustomEvent("survei:auth-changed"));
  }
}

function masterTemplateMetadata(metadata) {
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) {
    throw new Error("Metadata master harus berupa objek.");
  }
  const categories = ["academic", "business", "organization"];
  const complexities = ["simple", "intermediate", "expert"];
  if (!categories.includes(metadata.category)) throw new Error("Pilih kategori master yang valid.");
  if (!complexities.includes(metadata.complexity)) throw new Error("Pilih tingkat kompleksitas yang valid.");
  if (typeof metadata.description !== "string") throw new Error("Deskripsi master harus berupa teks.");
  const thumbnailUrl = metadata.thumbnail_url == null ? "" : metadata.thumbnail_url;
  if (typeof thumbnailUrl !== "string") throw new Error("URL thumbnail harus berupa teks.");
  return {
    code: requireText(metadata.code, "Kode master"),
    name: requireText(metadata.name, "Nama master"),
    category: metadata.category,
    description: metadata.description.trim(),
    complexity: metadata.complexity,
    thumbnail_url: thumbnailUrl.trim() || null
  };
}

function validateMasterTemplateConfig(config, requireQuestions) {
  if (!config || typeof config !== "object" || Array.isArray(config) ||
      config.schemaVersion !== 2 || !Array.isArray(config.questions) ||
      (requireQuestions && config.questions.length === 0)) {
    throw new Error("Config Master harus berupa Builder schemaVersion 2 dengan daftar pertanyaan.");
  }
  const questionIds = new Set();
  for (const question of config.questions) {
    if (!question || typeof question.questionId !== "string" || !question.questionId.trim() ||
        questionIds.has(question.questionId)) {
      throw new Error("Config Master memiliki questionId kosong atau duplikat.");
    }
    questionIds.add(question.questionId);
  }
  if (requireQuestions) {
    if (!globalThis.SurveiRenderer || typeof globalThis.SurveiRenderer.validate !== "function") {
      throw new Error("Validator Builder v2 tidak tersedia.");
    }
    globalThis.SurveiRenderer.validate(config);
  }
  return config;
}

function surveyBannerPublicUrl(imagePath) {
  const { url } = settings();
  const encodedPath = imagePath.split("/").map(segment => encodeURIComponent(segment)).join("/");
  return `${url}/storage/v1/object/public/${SURVEY_BANNER_BUCKET}/${encodedPath}`;
}

function validateSurveyBanner(row) {
  if (!row || typeof row !== "object" || Array.isArray(row)) {
    throw new Error("Respons banner dari server tidak valid.");
  }
  const id = requireUuid(row.id, "ID banner");
  if (!SURVEY_BANNER_CATEGORIES.includes(row.category) ||
      !["builtin", "user_upload"].includes(row.source) ||
      typeof row.name !== "string" || !row.name.trim() ||
      typeof row.description !== "string" ||
      typeof row.image_path !== "string" ||
      typeof row.image_url !== "string" ||
      typeof row.is_active !== "boolean") {
    throw new Error("Data banner dari server tidak lengkap atau tidak valid.");
  }

  const extension = "(?:png|jpg|jpeg|webp|gif)";
  const expectedPath = row.source === "builtin"
    ? new RegExp(`^builtin/${id}\\.${extension}$`)
    : new RegExp(`^user/${requireUuid(row.owner_id, "Pemilik banner")}/${id}\\.${extension}$`);
  if (row.source === "builtin" && row.owner_id !== null) {
    throw new Error("Banner bawaan tidak boleh memiliki pemilik pengguna.");
  }
  if (!expectedPath.test(row.image_path) || row.image_url !== surveyBannerPublicUrl(row.image_path)) {
    throw new Error("Lokasi aset banner dari server tidak sesuai.");
  }
  return { ...row };
}

function surveyBannerStoragePath(imagePath) {
  const encodedPath = imagePath.split("/").map(segment => encodeURIComponent(segment)).join("/");
  return `/storage/v1/object/${SURVEY_BANNER_BUCKET}/${encodedPath}`;
}

function surveyBannerRestPath(id) {
  return restPath("survey_banners", { id: `eq.${id}` });
}

async function fetchSurveyBanner(bannerId, session) {
  const rows = await selectRows("survey_banners", {
    select: SURVEY_BANNER_SELECT,
    id: `eq.${bannerId}`,
    limit: "1"
  }, session);
  if (!rows.length) throw new Error("Banner tidak ditemukan atau akses ditolak.");
  return validateSurveyBanner(rows[0]);
}

async function surveyBannerFileType(file) {
  if (!file || typeof file !== "object" || typeof file.type !== "string" ||
      typeof file.size !== "number" || typeof file.name !== "string" ||
      typeof file.slice !== "function") {
    throw new Error("Pilih file gambar yang valid.");
  }
  const extension = SURVEY_BANNER_MIME_TYPES[file.type];
  if (!extension) throw new Error("Format gambar harus JPEG, PNG, WebP, atau GIF.");
  if (file.size < 1 || file.size > SURVEY_BANNER_MAX_FILE_SIZE) {
    throw new Error("Ukuran gambar maksimal 5 MB.");
  }
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const matches = {
    "image/png": bytes.length >= 8 &&
      [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((value, index) => bytes[index] === value),
    "image/jpeg": bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff,
    "image/gif": bytes.length >= 6 &&
      ["GIF87a", "GIF89a"].includes(String.fromCharCode(...bytes.slice(0, 6))),
    "image/webp": bytes.length >= 12 &&
      String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
  };
  if (!matches[file.type]) throw new Error("Isi file tidak sesuai dengan format gambar yang dipilih.");
  return extension;
}

export const OnlineApi = Object.freeze({
  isValidEmail(email) {
    return typeof email === "string" && EMAIL_PATTERN.test(email.trim());
  },

  authMessage(error, flow) {
    return authErrorMessage(error, flow);
  },

  isConfigured() {
    try {
      settings();
      return true;
    } catch {
      return false;
    }
  },

  async signUp(email, password) {
    const normalizedEmail = requireEmail(email);
    const normalizedPassword = requireText(password, "Kata sandi");
    const result = await authRequest("signup", {
      query: { redirect_to: redirectUrl() },
      body: { email: normalizedEmail, password: normalizedPassword }
    });
    const authSession = result?.session || result;
    const user = authSession?.user || result?.user || (result?.id ? result : null);
    if (authSession?.access_token && user) {
      const signedInUser = storeSession({ ...authSession, user }).user;
      notifyAuthChanged();
      return { user: signedInUser, confirmationRequired: false };
    }
    return { user, confirmationRequired: true };
  },

  async signIn(email, password) {
    const result = await authRequest("token", {
      query: { grant_type: "password" },
      body: { email: requireEmail(email), password: requireText(password, "Kata sandi") }
    });
    const user = storeSession(result).user;
    notifyAuthChanged();
    return user;
  },

  async requestPasswordReset(email) {
    await authRequest("recover", {
      query: { redirect_to: redirectUrl() },
      body: { email: requireEmail(email) }
    });
  },

  async setNewPassword(password) {
    const session = await requireSession();
    await authRequest("user", {
      method: "PUT",
      accessToken: session.access_token,
      body: { password: requireText(password, "Kata sandi baru") }
    });
  },

  async consumeAuthCallback() {
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const queryParams = new URLSearchParams(window.location.search);
    const params = new URLSearchParams(queryParams);
    hashParams.forEach((value, key) => params.set(key, value));
    const type = params.get("type") || "";
    const error = params.get("error_description") || params.get("error");
    if (error) return { type, error };

    const accessToken = params.get("access_token");
    if (!accessToken) return null;
    const refreshToken = params.get("refresh_token");
    if (!refreshToken) throw new Error("Callback autentikasi tidak menyertakan refresh token.");
    const user = await authRequest("user", { method: "GET", accessToken });
    const session = storeSession({
      access_token: accessToken,
      refresh_token: refreshToken,
      expires_at: params.get("expires_at"),
      expires_in: params.get("expires_in"),
      user
    });
    return { type, user: session.user };
  },

  async signOut() {
    const session = await currentSession();
    if (!session) {
      clearSession();
      notifyAuthChanged();
      return;
    }
    await authRequest("logout", { accessToken: session.access_token });
    clearSession();
    notifyAuthChanged();
  },

  async getUser() {
    const session = await currentSession();
    return session ? session.user : null;
  },

  async isMasterTemplateAdmin() {
    const session = await currentSession();
    return session ? hasMasterTemplateAdminAccess(session) : false;
  },

  async isSuperAdmin() {
    const session = await currentSession();
    return session ? hasSuperAdminAccess(session) : false;
  },

  async listMasterTemplates() {
    const session = await requireMasterTemplateAdminSession();
    return selectRows("master_templates", {
      select: "id,code,name,category,description,complexity,thumbnail_url,status,current_version_id,created_at,updated_at",
      order: "category.asc,name.asc"
    }, session);
  },

  async listMasterTemplatesForSuperAdmin() {
    const session = await requireSuperAdminSession();
    return selectRows("master_templates", {
      select: "id,code,name,category,description,complexity,thumbnail_url,status,current_version_id,created_at,updated_at",
      order: "category.asc,name.asc"
    }, session);
  },

  async listMasterTemplatesWithVersionSummaryForSuperAdmin() {
    const session = await requireSuperAdminSession();
    const templates = await selectRows("master_templates", {
      select: "id,code,name,category,description,complexity,thumbnail_url,status,current_version_id,created_at,updated_at",
      order: "category.asc,name.asc"
    }, session);
    const versionIds = templates
      .map(template => template.current_version_id)
      .filter(Boolean)
      .map(id => requireUuid(id, "ID versi aktif"));
    if (!versionIds.length) {
      return templates.map(template => ({
        ...template,
        current_version_number: null,
        question_count: null
      }));
    }

    const versions = await selectRows("master_template_versions", {
      select: "id,template_id,version_number,config",
      id: `in.(${versionIds.join(",")})`
    }, session);
    const versionsById = new Map(versions.map(version => [version.id, version]));
    return templates.map(template => {
      if (!template.current_version_id) {
        return { ...template, current_version_number: null, question_count: null };
      }
      const version = versionsById.get(template.current_version_id);
      if (!version || version.template_id !== template.id) {
        throw new Error(`Versi aktif Master ${template.code} tidak ditemukan atau tidak cocok.`);
      }
      const config = validateMasterTemplateConfig(version.config, false);
      return {
        ...template,
        current_version_number: version.version_number,
        question_count: config.questions.length
      };
    });
  },

  async listPublishedMasterTemplates() {
    const session = await currentSession();
    return selectRows("master_templates", {
      select: "id,code,name,category,description,complexity,thumbnail_url,status,current_version_id,created_at,updated_at",
      status: "eq.published",
      order: "category.asc,name.asc"
    }, session);
  },

  async listSurveyBanners(category) {
    if (category != null && !SURVEY_BANNER_CATEGORIES.includes(category)) {
      throw new Error("Pilih kategori banner yang valid.");
    }
    const session = await currentSession();
    if (!session) return [];
    const query = {
      select: SURVEY_BANNER_SELECT,
      is_active: "eq.true",
      order: "category.asc,source.asc,name.asc",
      limit: "500"
    };
    if (category) query.category = `eq.${category}`;
    const rows = await selectRows("survey_banners", query, session);
    return rows.map(validateSurveyBanner);
  },

  async listPublishedSurveyBanners(category) {
    if (category != null && !SURVEY_BANNER_CATEGORIES.includes(category)) {
      throw new Error("Pilih kategori banner yang valid.");
    }
    const session = await currentSession();
    if (!session) return [];
    const query = {
      select: SURVEY_BANNER_SELECT,
      source: "eq.builtin",
      is_active: "eq.true",
      order: "category.asc,name.asc",
      limit: "500"
    };
    if (category) query.category = `eq.${category}`;
    const rows = await selectRows("survey_banners", query, session);
    return rows.map(validateSurveyBanner);
  },

  async listAllSurveyBannersForSuperAdmin() {
    const session = await requireSuperAdminSession();
    const rows = await selectRows("survey_banners", {
      select: SURVEY_BANNER_SELECT,
      order: "source.asc,category.asc,name.asc",
      limit: "500"
    }, session);
    return rows.map(validateSurveyBanner);
  },

  async getSurveyBanner(bannerId) {
    const id = requireUuid(bannerId, "ID banner");
    const session = await requireSession();
    return fetchSurveyBanner(id, session);
  },

  async uploadSurveyBanner(file, metadata) {
    const session = await requireSession();
    const details = metadata && typeof metadata === "object" ? metadata : {};
    const name = requireText(details.name, "Nama banner");
    const category = details.category;
    const description = details.description == null ? "" : details.description;
    const source = details.source == null ? "user_upload" : details.source;
    if (!SURVEY_BANNER_CATEGORIES.includes(category)) throw new Error("Pilih kategori banner yang valid.");
    if (name.length > 120) throw new Error("Nama banner maksimal 120 karakter.");
    if (typeof description !== "string" || description.length > 2000) {
      throw new Error("Deskripsi banner maksimal 2.000 karakter.");
    }
    if (!["builtin", "user_upload"].includes(source)) throw new Error("Sumber banner tidak valid.");
    if (source === "builtin" && !await hasSuperAdminAccess(session)) {
      const error = new Error("Hanya Super Admin yang dapat mengunggah banner bawaan.");
      error.status = 403;
      throw error;
    }
    const extension = await surveyBannerFileType(file);
    const id = globalThis.crypto?.randomUUID?.();
    if (!id) throw new Error("Browser tidak menyediakan generator ID aman untuk banner.");
    const ownerId = source === "builtin" ? null : session.user.id;
    const imagePath = source === "builtin"
      ? `builtin/${id}.${extension}`
      : `user/${ownerId}/${id}.${extension}`;
    const imageUrl = surveyBannerPublicUrl(imagePath);

    await send(surveyBannerStoragePath(imagePath), {
      method: "POST",
      rawBody: file,
      contentType: file.type,
      headers: { "x-upsert": "false" },
      session
    });

    let rows;
    try {
      rows = await send(restPath("survey_banners", {}), {
        method: "POST",
        profile: SCHEMA,
        prefer: "return=representation",
        body: {
          id,
          name,
          category,
          description: description.trim(),
          image_path: imagePath,
          image_url: imageUrl,
          source,
          owner_id: ownerId,
          is_active: true
        },
        session
      });
    } catch (error) {
      throw new Error(
        `Metadata banner gagal disimpan. File sudah terunggah dan tetap berada di Storage; hubungi admin untuk pemeriksaan: ${error.message}`,
        { cause: error }
      );
    }
    if (!Array.isArray(rows) || rows.length !== 1) {
      throw new Error("File banner sudah terunggah dan tetap berada di Storage, tetapi metadata galeri tidak dikembalikan server.");
    }
    return validateSurveyBanner(rows[0]);
  },

  async updateSurveyBanner(bannerId, metadata) {
    const id = requireUuid(bannerId, "ID banner");
    const session = await requireSuperAdminSession();
    const banner = await fetchSurveyBanner(id, session);
    if (banner.source !== "builtin") {
      const error = new Error("Hanya metadata banner master yang dapat dikelola di ruang ini.");
      error.status = 403;
      throw error;
    }
    const details = metadata && typeof metadata === "object" ? metadata : {};
    const name = requireText(details.name, "Nama banner");
    const category = details.category;
    const description = details.description == null ? "" : details.description;
    if (!SURVEY_BANNER_CATEGORIES.includes(category)) throw new Error("Pilih kategori banner yang valid.");
    if (name.length > 120) throw new Error("Nama banner maksimal 120 karakter.");
    if (typeof description !== "string" || description.length > 2000) {
      throw new Error("Deskripsi banner maksimal 2.000 karakter.");
    }
    const rows = await send(surveyBannerRestPath(id), {
      method: "PATCH",
      profile: SCHEMA,
      prefer: "return=representation",
      body: { name, category, description: description.trim() },
      session
    });
    if (!Array.isArray(rows) || rows.length !== 1) {
      throw new Error("Metadata banner tidak dapat diperbarui.");
    }
    return validateSurveyBanner(rows[0]);
  },

  async setSurveyBannerActive(bannerId, isActive) {
    const id = requireUuid(bannerId, "ID banner");
    if (typeof isActive !== "boolean") throw new Error("Status banner harus berupa boolean.");
    const session = await requireSuperAdminSession();
    const banner = await fetchSurveyBanner(id, session);
    if (banner.source !== "builtin") {
      const error = new Error("Hanya banner master yang dapat diaktifkan atau dinonaktifkan di ruang ini.");
      error.status = 403;
      throw error;
    }
    const rows = await send(surveyBannerRestPath(id), {
      method: "PATCH",
      profile: SCHEMA,
      prefer: "return=representation",
      body: { is_active: isActive },
      session
    });
    if (!Array.isArray(rows) || rows.length !== 1) {
      throw new Error("Status banner tidak dapat diperbarui.");
    }
    return validateSurveyBanner(rows[0]);
  },

  async deleteSurveyBanner(bannerId) {
    const id = requireUuid(bannerId, "ID banner");
    const session = await requireSession();
    const banner = await fetchSurveyBanner(id, session);
    if (banner.source === "builtin" && !await hasSuperAdminAccess(session)) {
      const error = new Error("Hanya Super Admin yang dapat menonaktifkan banner bawaan.");
      error.status = 403;
      throw error;
    }
    if (banner.source === "user_upload" && banner.owner_id !== session.user.id) {
      const error = new Error("Anda hanya dapat menghapus banner yang Anda unggah.");
      error.status = 403;
      throw error;
    }

    const rows = await send(surveyBannerRestPath(id), {
      method: "PATCH",
      profile: SCHEMA,
      prefer: "return=representation",
      body: { is_active: false },
      session
    });
    if (!Array.isArray(rows) || rows.length !== 1) {
      throw new Error("Banner tidak dapat dinonaktifkan atau akses ditolak.");
    }
    return { ...validateSurveyBanner(rows[0]), storageDeleted: false };
  },

  async getMasterTemplateVersion(templateId, versionId) {
    const templateUuid = requireUuid(templateId, "ID master");
    const versionUuid = requireUuid(versionId, "ID versi master");
    const session = await currentSession();
    const rows = await selectRows("master_template_versions", {
      select: "id,template_id,version_number,config",
      id: `eq.${versionUuid}`,
      template_id: `eq.${templateUuid}`,
      limit: "1"
    }, session);
    if (rows.length !== 1) throw new Error("Versi aktif Master tidak ditemukan atau tidak dapat dibaca.");
    const version = rows[0];
    if (version.id !== versionUuid || version.template_id !== templateUuid) {
      throw new Error("Versi aktif tidak cocok dengan Master yang diminta.");
    }
    if (!version.config || typeof version.config !== "object" || Array.isArray(version.config) ||
        version.config.schemaVersion !== 2 || !Array.isArray(version.config.questions)) {
      throw new Error("Config versi Master tidak valid atau bukan schemaVersion 2.");
    }
    const questionIds = new Set();
    for (const question of version.config.questions) {
      if (!question || typeof question.questionId !== "string" || !question.questionId.trim() ||
          questionIds.has(question.questionId)) {
        throw new Error("Config versi Master memiliki questionId kosong atau duplikat.");
      }
      questionIds.add(question.questionId);
    }
    return version.config;
  },

  async getMasterTemplateVersionsByIds(versionIds) {
    if (!Array.isArray(versionIds)) {
      throw new Error("Daftar ID versi Master tidak valid.");
    }
    const ids = Array.from(new Set(
      versionIds.map(id => requireUuid(id, "ID versi Master"))
    ));
    if (!ids.length) return [];

    const session = await currentSession();
    return selectRows("master_template_versions", {
      select: "id,template_id,version_number,config",
      id: `in.(${ids.join(",")})`
    }, session);
  },

  async listMasterTemplateVersionsForSuperAdmin(templateId) {
    const templateUuid = requireUuid(templateId, "ID master");
    const session = await requireSuperAdminSession();
    const versions = await selectRows("master_template_versions", {
      select: "id,template_id,version_number,change_notes,created_at",
      template_id: `eq.${templateUuid}`,
      order: "version_number.desc"
    }, session);
    return versions.map(version => {
      if (version.template_id !== templateUuid ||
          !Number.isInteger(version.version_number) || version.version_number < 1) {
        throw new Error("Riwayat versi Master tidak valid.");
      }
      requireUuid(version.id, "ID versi master");
      return version;
    });
  },

  async saveMasterTemplateVersion(templateId, config, changeNotes) {
    const templateUuid = requireUuid(templateId, "ID master");
    const masterConfig = validateMasterTemplateConfig(config, true);
    const session = await requireSuperAdminSession();
    const masters = await selectRows("master_templates", {
      select: "id,status,current_version_id",
      id: `eq.${templateUuid}`,
      limit: "1"
    }, session);
    if (masters.length !== 1 || masters[0].id !== templateUuid) {
      throw new Error("Master yang akan disimpan tidak ditemukan atau tidak dapat diakses.");
    }

    const previousVersions = await selectRows("master_template_versions", {
      select: "version_number",
      template_id: `eq.${templateUuid}`,
      order: "version_number.desc",
      limit: "1"
    }, session);
    const latestVersion = previousVersions[0]?.version_number || 0;
    if (!Number.isInteger(latestVersion) || latestVersion < 0) {
      throw new Error("Nomor versi Master yang tersimpan tidak valid.");
    }
    const note = changeNotes == null ? "" : changeNotes;
    if (typeof note !== "string") throw new Error("Catatan versi harus berupa teks.");
    const rows = await send(restPath("master_template_versions"), {
      method: "POST",
      profile: SCHEMA,
      prefer: "return=representation",
      body: {
        template_id: templateUuid,
        version_number: latestVersion + 1,
        config: masterConfig,
        change_notes: note.trim(),
        created_by: session.user.id
      },
      session
    });
    if (!Array.isArray(rows) || rows.length !== 1 ||
        rows[0].template_id !== templateUuid ||
        rows[0].version_number !== latestVersion + 1) {
      throw new Error("Server tidak mengembalikan versi Master yang tersimpan.");
    }
    const versionId = requireUuid(rows[0].id, "ID versi master");

    if (["draft", "review"].includes(masters[0].status)) {
      const updated = await send(restPath("master_templates", {
        id: `eq.${templateUuid}`,
        status: `eq.${masters[0].status}`
      }), {
        method: "PATCH",
        profile: SCHEMA,
        prefer: "return=representation",
        body: {
          current_version_id: versionId,
          updated_by: session.user.id,
          updated_at: new Date().toISOString()
        },
        session
      });
      if (!Array.isArray(updated) || updated.length !== 1) {
        throw new Error("Versi tersimpan, tetapi belum berhasil ditetapkan sebagai versi master draft.");
      }
    }
    return rows[0];
  },

  async publishMasterTemplate(templateId, versionId) {
    const templateUuid = requireUuid(templateId, "ID master");
    const versionUuid = requireUuid(versionId, "ID versi master");
    const session = await requireSuperAdminSession();
    const config = await OnlineApi.getMasterTemplateVersion(templateUuid, versionUuid);
    validateMasterTemplateConfig(config, true);
    const rows = await send(restPath("master_templates", {
      id: `eq.${templateUuid}`
    }), {
      method: "PATCH",
      profile: SCHEMA,
      prefer: "return=representation",
      body: {
        status: "published",
        current_version_id: versionUuid,
        updated_by: session.user.id,
        updated_at: new Date().toISOString()
      },
      session
    });
    if (!Array.isArray(rows) || rows.length !== 1 ||
        rows[0].id !== templateUuid || rows[0].current_version_id !== versionUuid ||
        rows[0].status !== "published") {
      throw new Error("Master tidak berhasil diterbitkan dengan versi yang dipilih.");
    }
    return rows[0];
  },

  async archiveMasterTemplate(templateId) {
    const templateUuid = requireUuid(templateId, "ID master");
    const session = await requireSuperAdminSession();
    const rows = await send(restPath("master_templates", {
      id: `eq.${templateUuid}`
    }), {
      method: "PATCH",
      profile: SCHEMA,
      prefer: "return=representation",
      body: {
        status: "archived",
        updated_by: session.user.id,
        updated_at: new Date().toISOString()
      },
      session
    });
    if (!Array.isArray(rows) || rows.length !== 1 ||
        rows[0].id !== templateUuid || rows[0].status !== "archived") {
      throw new Error("Master tidak berhasil diarsipkan.");
    }
    return rows[0];
  },

  async saveMasterTemplateMetadata(metadata, templateId) {
    const session = await requireSuperAdminSession();
    const payload = masterTemplateMetadata(metadata);
    const isUpdate = templateId !== undefined;
    const query = isUpdate ? { id: `eq.${requireUuid(templateId, "ID master")}` } : {};
    const body = isUpdate
      ? { ...payload, updated_by: session.user.id, updated_at: new Date().toISOString() }
      : { ...payload, status: "draft", created_by: session.user.id };
    const rows = await send(restPath("master_templates", query), {
      method: isUpdate ? "PATCH" : "POST",
      profile: SCHEMA,
      prefer: "return=representation",
      body,
      session
    });
    if (!Array.isArray(rows) || rows.length !== 1) {
      throw new Error("Server tidak mengembalikan metadata master yang tersimpan.");
    }
    return rows[0];
  },

  async createOrganization(name) {
    const session = await requireSession();
    const organizationId = await rpc("create_organization", {
      p_name: requireText(name, "Nama organisasi"),
      p_slug: null,
      p_description: ""
    }, session);
    return requireUuid(organizationId, "ID organisasi");
  },

  async listOrganizations() {
    const session = await requireSession();
    const memberships = await selectRows("organization_memberships", {
      select: "organization_id,role",
      user_id: `eq.${session.user.id}`,
      order: "created_at.asc"
    }, session);
    if (!memberships.length) return [];

    const ids = Array.from(new Set(memberships.map(item => requireUuid(item.organization_id, "ID organisasi"))));
    const organizations = await selectRows("organizations", {
      select: "id,name,slug",
      id: `in.(${ids.join(",")})`
    }, session);
    const byId = new Map(organizations.map(item => [item.id, item]));
    return memberships.map(item => {
      const organization = byId.get(item.organization_id);
      if (!organization) throw new Error("Data organisasi untuk keanggotaan tidak ditemukan.");
      return { ...organization, role: item.role };
    });
  },

  async saveSurveyDraft(config, organizationId) {
    const session = await requireSession();
    const surveyId = requireUuid(config?.surveyId, "ID survei");
    const orgId = requireUuid(organizationId, "ID organisasi");
    const title = requireText(config?.survey?.title, "Judul survei");
    const category = config?.survey?.category;
    if (!["academic", "business", "organization"].includes(category)) {
      throw new Error("Pilih kategori survei sebelum menyimpan online.");
    }
    const payload = {
      title,
      description: typeof config.survey.description === "string" ? config.survey.description : "",
      category,
      draft_config: config,
      updated_at: new Date().toISOString()
    };
    const existing = await selectRows("surveys", {
      select: "id",
      id: `eq.${surveyId}`,
      organization_id: `eq.${orgId}`,
      limit: "1"
    }, session);

    if (existing.length) {
      const query = new URLSearchParams({ id: `eq.${surveyId}`, organization_id: `eq.${orgId}` });
      await send(`/rest/v1/surveys?${query}`, {
        method: "PATCH",
        profile: SCHEMA,
        prefer: "return=minimal",
        body: payload,
        session
      });
    } else {
      await send("/rest/v1/surveys", {
        method: "POST",
        profile: SCHEMA,
        prefer: "return=minimal",
        body: {
          id: surveyId,
          organization_id: orgId,
          ...payload,
          status: "draft",
          identity_mode: "anonymous",
          duplicate_policy: "unrestricted",
          created_by: session.user.id
        },
        session
      });
    }
    return { surveyId, saved: true };
  },

  async publishSurvey(config, organizationId) {
    const session = await requireSession();
    const surveyId = requireUuid(config?.surveyId, "ID survei");
    await this.saveSurveyDraft(config, organizationId);
    const versionId = requireUuid(await rpc("publish_survey", {
      p_survey_id: surveyId
    }, session), "ID versi publikasi");

    const [survey] = await surveyRowsById(surveyId, session);
    if (!survey || survey.latest_published_version_id !== versionId ||
        typeof survey.public_slug !== "string" || !survey.public_slug) {
      throw new Error("Survei berhasil diproses, tetapi data slug publik tidak ditemukan.");
    }
    const [version] = await selectRows("survey_versions", {
      select: "version_number,published_at",
      id: `eq.${versionId}`,
      limit: "1"
    }, session);
    if (!version || !Number.isInteger(version.version_number)) {
      throw new Error("Versi survei berhasil dibuat, tetapi nomor versinya tidak ditemukan.");
    }
    return {
      slug: survey.public_slug,
      versionId,
      versionNumber: version.version_number,
      publishedAt: version.published_at,
      publicPath: `/s/${encodeURIComponent(survey.public_slug)}`
    };
  },

  async listSurveys(organizationId) {
    const session = await requireSession();
    const orgId = requireUuid(organizationId, "ID organisasi");
    const rows = await selectRows("surveys", {
      select: "id,title,status,public_slug,updated_at,latest_published_version_id,organization_id",
      organization_id: `eq.${orgId}`,
      order: "updated_at.desc"
    }, session);
    return rows.map(row => ({
      id: row.id,
      title: row.title,
      status: row.status,
      slug: row.public_slug,
      published: row.status === "published",
      updatedAt: row.updated_at,
      latestPublishedVersionId: row.latest_published_version_id,
      organizationId: row.organization_id
    }));
  },

  async listResponses(surveyId) {
    const session = await requireSession();
    const id = requireUuid(surveyId, "ID survei");
    const responses = await selectRows("responses", {
      select: "id,survey_id,survey_version_id,answers,submitted_at",
      survey_id: `eq.${id}`,
      order: "submitted_at.desc",
      limit: "100"
    }, session);
    const versionIds = Array.from(new Set(responses.map(item =>
      requireUuid(item.survey_version_id, "ID versi survei")
    )));
    if (!versionIds.length) return [];
    const versions = await selectRows("survey_versions", {
      select: "id,version_number,snapshot",
      id: `in.(${versionIds.join(",")})`
    }, session);
    const versionNumbers = new Map(versions.map(item => [item.id, item.version_number]));
    const snapshots = new Map(versions.map(item => [item.id, item.snapshot]));
    return responses.map(response => ({
      ...response,
      version_number: versionNumbers.get(response.survey_version_id) || null,
      snapshot: snapshots.get(response.survey_version_id) || null
    }));
  },

  async countResponses(surveyId) {
    const session = await requireSession();
    const id = requireUuid(surveyId, "ID survei");
    const result = await send(restPath("responses", {
      select: "id",
      survey_id: `eq.${id}`,
      limit: "1"
    }), {
      profile: SCHEMA,
      session,
      prefer: "count=exact",
      range: "0-0",
      includeCount: true
    });
    if (!Array.isArray(result.data)) throw new Error("Respons jumlah survei tidak valid.");
    return result.count;
  },

  async getPublicSurvey(slug) {
    const publicSlug = requireText(slug, "Slug survei");
    const result = await rpc("get_public_survey", { p_public_slug: publicSlug });
    if (!result || typeof result !== "object" || !result.snapshot || typeof result.snapshot !== "object") {
      throw new Error("Survei publik tidak ditemukan atau respons server tidak valid.");
    }
    return {
      surveyId: result.survey_id,
      versionId: requireUuid(result.version_id, "ID versi survei"),
      title: result.title,
      description: result.description,
      category: result.category,
      config: result.snapshot
    };
  },

  async submitResponse(slug, versionId, answers) {
    if (!answers || typeof answers !== "object" || Array.isArray(answers)) {
      throw new Error("Jawaban survei tidak valid.");
    }
    const responseId = await rpc("submit_public_response", {
      p_public_slug: requireText(slug, "Slug survei"),
      p_survey_version_id: requireUuid(versionId, "ID versi survei"),
      p_answers: answers
    });
    return { responseId: requireUuid(responseId, "ID respons"), submitted: true };
  }
});
