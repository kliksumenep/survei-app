import "../../../shared/survei-renderer.js";

type JsonRecord = Record<string, unknown>;
type RendererApi = {
  validate(config: unknown): boolean;
  validateAnswers(config: unknown, answers: unknown): {
    valid: boolean;
    errors: Array<{ questionId: string; code: string; message: string }>;
  };
};

type DenoApi = { env: { get(name: string): string | undefined } };
const denoRuntime = (globalThis as typeof globalThis & { Deno?: DenoApi }).Deno;
const renderer = (globalThis as typeof globalThis & { SurveiRenderer?: RendererApi }).SurveiRenderer;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const encoder = new TextEncoder();

export class HttpError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function env(name: string): string | undefined {
  return denoRuntime?.env.get(name);
}

export function isRecord(value: unknown): value is JsonRecord {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function assertUuid(value: unknown, label: string): string {
  if (typeof value !== "string" || !UUID_PATTERN.test(value)) {
    throw new HttpError(400, "invalid_input", `${label} harus berupa UUID yang valid.`);
  }
  return value;
}

export function assertSlug(value: unknown): string {
  if (typeof value !== "string" || value.length < 3 || value.length > 60 || !SLUG_PATTERN.test(value)) {
    throw new HttpError(400, "invalid_slug", "Slug harus terdiri dari 3–60 karakter huruf kecil, angka, atau tanda hubung.");
  }
  return value;
}

export function validateSurveyConfig(config: unknown): asserts config is JsonRecord {
  if (!isRecord(config) || config.schemaVersion !== 2) {
    throw new HttpError(400, "invalid_config", "Konfigurasi survei harus menggunakan schema v2.");
  }
  if (!renderer) throw new HttpError(500, "renderer_unavailable", "Runtime validasi survei tidak tersedia.");
  try {
    renderer.validate(config);
  } catch (error) {
    const message = error instanceof Error ? error.message : "schema tidak valid";
    throw new HttpError(422, "invalid_config", `Konfigurasi survei tidak valid: ${message}`);
  }
  if (!Array.isArray(config.questions) || config.questions.length < 1 || config.questions.length > 200) {
    throw new HttpError(422, "invalid_questions", "Survei harus berisi 1–200 pertanyaan.");
  }
  if (JSON.stringify(config).length > 2_000_000) {
    throw new HttpError(413, "config_too_large", "Konfigurasi survei melebihi batas 2 MB.");
  }
}

export function validateAnswers(config: unknown, answers: unknown) {
  if (!renderer) throw new HttpError(500, "renderer_unavailable", "Runtime validasi survei tidak tersedia.");
  if (!isRecord(answers)) throw new HttpError(400, "invalid_answers", "Jawaban harus berupa objek.");
  if (new TextEncoder().encode(JSON.stringify(answers)).byteLength > 65_536) {
    throw new HttpError(413, "answers_too_large", "Jawaban melebihi batas 64 KB.");
  }
  const result = renderer.validateAnswers(config, answers);
  if (!result.valid) {
    throw new HttpError(422, "invalid_answers", "Jawaban tidak sesuai dengan pertanyaan survei.", result.errors);
  }
  return answers;
}

function allowedOrigins(): string[] {
  return (env("SURVEI_ALLOWED_ORIGINS") || "")
    .split(",")
    .map(origin => origin.trim())
    .filter(Boolean);
}

function corsHeaders(request: Request): Headers {
  const headers = new Headers({
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin"
  });
  const origin = request.headers.get("origin");
  if (origin && allowedOrigins().includes(origin)) headers.set("Access-Control-Allow-Origin", origin);
  return headers;
}

export function jsonResponse(request: Request, body: unknown, status = 200): Response {
  const headers = corsHeaders(request);
  headers.set("Content-Type", "application/json; charset=utf-8");
  return new Response(JSON.stringify(body), { status, headers });
}

export async function handleJson(
  request: Request,
  maxBytes: number,
  handler: (body: JsonRecord, request: Request) => Promise<unknown>
): Promise<Response> {
  const headers = corsHeaders(request);
  if (request.method === "OPTIONS") {
    if (request.headers.has("origin") && !headers.has("Access-Control-Allow-Origin")) {
      return jsonResponse(request, { error: { code: "origin_not_allowed", message: "Origin tidak diizinkan." } }, 403);
    }
    return new Response(null, { status: 204, headers });
  }
  if (request.method !== "POST") {
    return jsonResponse(request, { error: { code: "method_not_allowed", message: "Gunakan POST." } }, 405);
  }
  if (request.headers.has("origin") && !headers.has("Access-Control-Allow-Origin")) {
    return jsonResponse(request, { error: { code: "origin_not_allowed", message: "Origin tidak diizinkan." } }, 403);
  }

  try {
    const body = await readJson(request, maxBytes);
    const result = await handler(body, request);
    return jsonResponse(request, { data: result });
  } catch (error) {
    if (error instanceof HttpError) {
      return jsonResponse(request, {
        error: {
          code: error.code,
          message: error.message,
          ...(error.details === undefined ? {} : { details: error.details })
        }
      }, error.status);
    }
    console.error("Survey endpoint failed:", error instanceof Error ? error.name : "UnknownError");
    return jsonResponse(request, { error: { code: "internal_error", message: "Permintaan gagal diproses." } }, 500);
  }
}

async function readJson(request: Request, maxBytes: number): Promise<JsonRecord> {
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    throw new HttpError(415, "unsupported_media_type", "Kirim data dengan Content-Type application/json.");
  }
  const declaredSize = Number(request.headers.get("content-length") || 0);
  if (declaredSize > maxBytes) throw new HttpError(413, "request_too_large", "Ukuran permintaan melebihi batas.");
  if (!request.body) throw new HttpError(400, "invalid_json", "Body JSON wajib diisi.");

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new HttpError(413, "request_too_large", "Ukuran permintaan melebihi batas.");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  chunks.forEach(chunk => {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  });

  let parsed: unknown;
  try {
    parsed = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    throw new HttpError(400, "invalid_json", "Body harus berupa JSON yang valid.");
  }
  if (!isRecord(parsed)) throw new HttpError(400, "invalid_json", "Body JSON harus berupa objek.");
  return parsed;
}

export function getSupabaseEnv() {
  const url = env("SUPABASE_URL")?.replace(/\/+$/, "");
  const anonKey = env("SUPABASE_ANON_KEY");
  const serviceKey = env("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anonKey || !serviceKey) {
    throw new HttpError(500, "server_not_configured", "Konfigurasi Supabase server belum lengkap.");
  }
  return { url, anonKey, serviceKey };
}

export async function requireUser(request: Request) {
  const authorization = request.headers.get("authorization") || "";
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) throw new HttpError(401, "authentication_required", "Login diperlukan untuk tindakan ini.");

  const { url, anonKey } = getSupabaseEnv();
  const response = await fetch(`${url}/auth/v1/user`, {
    headers: { apikey: anonKey, Authorization: `Bearer ${match[1]}` }
  });
  if (!response.ok) throw new HttpError(401, "invalid_session", "Sesi login tidak valid atau sudah berakhir.");
  const user: unknown = await response.json();
  if (!isRecord(user) || typeof user.id !== "string" || !UUID_PATTERN.test(user.id)) {
    throw new HttpError(401, "invalid_session", "Identitas akun tidak valid.");
  }
  return { id: user.id, accessToken: match[1] };
}

function serviceHeaders(schema = "survei"): HeadersInit {
  const { serviceKey } = getSupabaseEnv();
  return {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    "Content-Type": "application/json",
    "Accept-Profile": schema,
    "Content-Profile": schema
  };
}

function databaseError(response: Response, body: unknown): HttpError {
  const record = isRecord(body) ? body : {};
  const code = typeof record.code === "string" ? record.code : "";
  if (code === "23505") return new HttpError(409, "conflict", "Slug atau aturan duplikasi bertabrakan.");
  if (code === "42501") return new HttpError(403, "forbidden", "Akun tidak memiliki izin untuk tindakan ini.");
  if (code === "P0002") return new HttpError(404, "not_found", "Survei atau versi tidak ditemukan.");
  if (code === "22023") return new HttpError(400, "invalid_input", "Data tidak valid untuk operasi ini.");
  if (code === "55000") return new HttpError(409, "operation_not_allowed", "Status survei tidak mengizinkan operasi ini.");
  if (code === "57014") return new HttpError(429, "rate_limited", "Terlalu banyak permintaan. Coba lagi nanti.");
  return new HttpError(response.status >= 500 ? 502 : 400, "database_request_failed", "Operasi database gagal.");
}

export async function callRpc(name: string, args: JsonRecord): Promise<unknown> {
  const { url } = getSupabaseEnv();
  const response = await fetch(`${url}/rest/v1/rpc/${encodeURIComponent(name)}`, {
    method: "POST",
    headers: serviceHeaders(),
    body: JSON.stringify(args)
  });
  const text = await response.text();
  let result: unknown = null;
  try {
    result = text ? JSON.parse(text) : null;
  } catch {
    if (response.ok) throw new HttpError(502, "invalid_database_response", "Respons database tidak valid.");
  }
  if (!response.ok) throw databaseError(response, result);
  return result;
}

export async function readRows(table: string, query: string): Promise<unknown[]> {
  const { url } = getSupabaseEnv();
  const response = await fetch(`${url}/rest/v1/${encodeURIComponent(table)}?${query}`, {
    headers: serviceHeaders()
  });
  const text = await response.text();
  let result: unknown = null;
  try {
    result = text ? JSON.parse(text) : null;
  } catch {
    if (response.ok) throw new HttpError(502, "invalid_database_response", "Respons database tidak valid.");
  }
  if (!response.ok) throw databaseError(response, result);
  if (!Array.isArray(result)) throw new HttpError(502, "invalid_database_response", "Respons database tidak valid.");
  return result;
}

export function assertOrganizationRole(
  rows: unknown[],
  allowed: string[]
): string {
  const member = rows.find(row => isRecord(row) && typeof row.role === "string");
  if (!isRecord(member) || typeof member.role !== "string" || !allowed.includes(member.role)) {
    throw new HttpError(403, "forbidden", "Akun tidak memiliki peran yang diperlukan pada organisasi ini.");
  }
  return member.role;
}

export async function sha256(value: string): Promise<string> {
  const hash = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, "0")).join("");
}

export async function requestFingerprint(request: Request): Promise<string> {
  const secret = env("RESPONSE_RATE_LIMIT_SECRET");
  if (!secret || secret.length < 32) {
    throw new HttpError(500, "server_not_configured", "Proteksi laju respons belum dikonfigurasi.");
  }
  const forwarded = request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(forwarded));
  return Array.from(new Uint8Array(signature), byte => byte.toString(16).padStart(2, "0")).join("");
}
