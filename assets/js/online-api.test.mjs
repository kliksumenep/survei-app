import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";

const originalWindow = globalThis.window;
const originalStorageDescriptor = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
const originalFetch = globalThis.fetch;
const { OnlineApi } = await import("./online-api.js");

const userId = "11111111-1111-4111-8111-111111111111";
const superAdminId = "7282f8d4-fa76-468c-8d9d-1707b9c8b6fd";
const organizationId = "22222222-2222-4222-8222-222222222222";
const surveyId = "33333333-3333-4333-8333-333333333333";
const versionId = "44444444-4444-4444-8444-444444444444";
const masterTemplateId = "55555555-5555-4555-8555-555555555555";

let storage;
let requests;

function masterConfig() {
  return {
    schemaVersion: 2,
    surveyId: "master-survey",
    slug: "",
    survey: {
      category: "academic",
      title: "Master Uji",
      description: "Deskripsi.",
      surveyInfo: "Informasi responden.",
      criteria: [],
      consent: "Saya bersedia."
    },
    organizer: {
      name: "Tim Uji",
      category: "Uji",
      responsible: { name: "Admin Uji", role: "Pengelola" },
      contacts: { whatsapp: "", email: "", location: "" }
    },
    assets: { bannerImage: "", organizerLogo: "" },
    questions: [{
      questionId: "master-question-1",
      type: "radio",
      title: "Pertanyaan uji",
      description: "",
      required: true,
      typeSettings: { radio: { options: ["Ya", "Tidak"] } }
    }],
    publication: { latestPublishedVersionId: "", latestPublishedAt: "" },
    openGraph: { title: "", description: "", image: "" }
  };
}

function response(payload, status = 200, headers = {}) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get(name) {
        return headers[name.toLowerCase()] || null;
      }
    },
    async text() {
      return payload === null ? "" : JSON.stringify(payload);
    }
  };
}

function sessionResponse(authUserId = userId) {
  return {
    access_token: "test-access-token",
    refresh_token: "test-refresh-token",
    expires_in: 3600,
    user: { id: authUserId, email: "tester@example.test" }
  };
}

beforeEach(() => {
  storage = new Map();
  requests = [];
  globalThis.window = {
    SURVEI_CONFIG: {
      supabase: {
        url: "https://project.supabase.co",
        publishableKey: "sb_publishable_test"
      }
    },
    location: {
      origin: "https://survei.example.test",
      pathname: "/",
      search: "",
      hash: ""
    }
  };
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    writable: true,
    value: {
      getItem: key => storage.get(key) || null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: key => storage.delete(key)
    }
  });
});

afterEach(() => {
  globalThis.window = originalWindow;
  if (originalStorageDescriptor) {
    Object.defineProperty(globalThis, "localStorage", originalStorageDescriptor);
  } else {
    delete globalThis.localStorage;
  }
  globalThis.fetch = originalFetch;
});

test("public survey and response use the exposed survei RPC schema", async () => {
  globalThis.fetch = async (url, options) => {
    requests.push({ url: String(url), options });
    if (String(url).endsWith("/rpc/get_public_survey")) {
      return response({
        survey_id: surveyId,
        version_id: versionId,
        title: "Test survey",
        description: "",
        category: "academic",
        snapshot: { surveyId, survey: { title: "Test survey" }, questions: [] }
      });
    }
    return response("55555555-5555-4555-8555-555555555555");
  };

  const published = await OnlineApi.getPublicSurvey("test-survey");
  assert.equal(published.versionId, versionId);
  assert.equal(published.config.survey.title, "Test survey");
  assert.deepEqual(JSON.parse(requests[0].options.body), { p_public_slug: "test-survey" });
  assert.equal(requests[0].options.headers["Accept-Profile"], "survei");
  assert.equal(requests[0].options.headers["Content-Profile"], "survei");

  await OnlineApi.submitResponse("test-survey", versionId, { q1: "answer" });
  assert.match(requests[1].url, /\/rpc\/submit_public_response$/);
  assert.deepEqual(JSON.parse(requests[1].options.body), {
    p_public_slug: "test-survey",
    p_survey_version_id: versionId,
    p_answers: { q1: "answer" }
  });
  assert.equal(requests[1].options.headers["Content-Profile"], "survei");
});

test("public submit errors are human-readable and mark uncertain outcomes", async () => {
  globalThis.fetch = async () => response({
    code: "P0002",
    message: "raw database details"
  }, 404);
  await assert.rejects(
    OnlineApi.submitResponse("test-survey", versionId, {}),
    error => error.message.includes("Survei mungkin telah ditutup") && error.uncertain === false
  );

  globalThis.fetch = async () => { throw new TypeError("Failed to fetch"); };
  await assert.rejects(
    OnlineApi.submitResponse("test-survey", versionId, {}),
    error => error.message === "Koneksi bermasalah. Periksa internet Anda dan coba kembali." &&
      error.uncertain === true
  );
});

test("workspace organization reads surface network failure instead of hanging", async () => {
  globalThis.fetch = async (url, options) => {
    requests.push({ url: String(url), options });
    if (String(url).includes("/auth/v1/token?")) return response(sessionResponse());
    throw new TypeError("Failed to fetch");
  };
  await OnlineApi.signIn("tester@example.test", "password");
  await assert.rejects(
    OnlineApi.listOrganizations(),
    error => error.message === "Koneksi bermasalah. Periksa internet Anda dan coba kembali."
  );
});

test("workspace requests can timeout instead of loading indefinitely", async () => {
  globalThis.fetch = async (url, options) => {
    requests.push({ url: String(url), options });
    if (String(url).includes("/auth/v1/token?")) return response(sessionResponse());
    await new Promise((resolve, reject) => {
      options.signal?.addEventListener("abort", () => reject(new Error("aborted")), { once: true });
    });
    return response([]);
  };
  await OnlineApi.signIn("tester@example.test", "password");
  await assert.rejects(
    OnlineApi.listOrganizations().catch(error => {
      throw error;
    }),
    error => error.code === "NETWORK_TIMEOUT" && /batas waktu/.test(error.message)
  );
});

test("authenticated project reads and draft writes use survei profile headers", async () => {
  globalThis.fetch = async (url, options) => {
    const request = { url: String(url), options };
    requests.push(request);
    if (request.url.includes("/auth/v1/token?")) return response(sessionResponse());
    if (request.url.includes("/organization_memberships?")) {
      return response([{ organization_id: organizationId, role: "owner" }]);
    }
    if (request.url.includes("/organizations?")) {
      return response([{ id: organizationId, name: "Test org", slug: null }]);
    }
    if (request.url.includes("/surveys?")) return response([]);
    return response(null);
  };

  await OnlineApi.signIn("tester@example.test", "password");
  const organizations = await OnlineApi.listOrganizations();
  assert.equal(organizations[0].role, "owner");
  assert.equal(requests[1].options.headers["Accept-Profile"], "survei");

  await OnlineApi.saveSurveyDraft({
    surveyId,
    survey: { title: "Test draft", description: "", category: "academic" }
  }, organizationId);
  const insert = requests.find(request => request.options.method === "POST" &&
    request.url.endsWith("/rest/v1/surveys"));
  assert.ok(insert);
  assert.equal(insert.options.headers["Content-Profile"], "survei");
  assert.equal(insert.options.headers["Accept-Profile"], "survei");
  assert.equal(JSON.parse(insert.options.body).created_by, userId);
  assert.equal(requests.some(request => request.url.includes("/functions/v1/")), false);
});

test("publication saves the draft, invokes publish_survey, and reads trigger-generated slug", async () => {
  globalThis.fetch = async (url, options) => {
    const request = { url: String(url), options };
    requests.push(request);
    if (request.url.includes("/auth/v1/token?")) return response(sessionResponse());
    if (request.url.includes("/rest/v1/surveys?") && request.options.method === "GET") {
      if (request.url.includes("select=id%2Cpublic_slug")) {
        return response([{
          id: surveyId,
          public_slug: "test-draft-33333333",
          status: "published",
          latest_published_version_id: versionId
        }]);
      }
      return response([{ id: surveyId }]);
    }
    if (request.url.endsWith("/rpc/publish_survey")) return response(versionId);
    if (request.url.includes("/rest/v1/survey_versions?")) {
      return response([{ version_number: 1, published_at: "2026-12-15T00:00:00Z" }]);
    }
    return response(null);
  };

  await OnlineApi.signIn("tester@example.test", "password");
  const result = await OnlineApi.publishSurvey({
    surveyId,
    survey: { title: "Test draft", description: "", category: "business" }
  }, organizationId);
  const publishCall = requests.find(request => request.url.endsWith("/rpc/publish_survey"));
  assert.deepEqual(JSON.parse(publishCall.options.body), { p_survey_id: surveyId });
  assert.equal(publishCall.options.headers["Content-Profile"], "survei");
  assert.equal(publishCall.options.headers["Accept-Profile"], "survei");
  assert.equal(result.slug, "test-draft-33333333");
  assert.equal(result.versionId, versionId);
});

test("blocks online publication when WhatsApp follow-up is enabled without server validation", async () => {
  globalThis.fetch = async (url, options) => {
    requests.push({ url: String(url), options });
    if (String(url).includes("/auth/v1/token?")) return response(sessionResponse());
    return response([]);
  };
  await OnlineApi.signIn("tester@example.test", "password");
  await assert.rejects(
    OnlineApi.publishSurvey({
      surveyId,
      survey: { title: "Test survey", category: "academic" },
      respondentExperience: { whatsappFollowUp: { enabled: true } }
    }, organizationId),
    /Publikasi dengan tindak lanjut WhatsApp belum diaktifkan/
  );
  assert.equal(requests.some(request => request.url.includes("/rpc/publish_survey")), false);
  assert.equal(requests.some(request => request.url.endsWith("/rest/v1/surveys")), false);
});

test("project summaries compare draft content with the active snapshot", async () => {
  const secondSurveyId = "66666666-6666-4666-8666-666666666666";
  const secondVersionId = "77777777-7777-4777-8777-777777777777";
  const publishedConfig = {
    schemaVersion: 2,
    surveyId,
    slug: "",
    survey: { title: "Test survey", category: "academic" },
    questions: [{ questionId: "q1", title: "Question" }],
    publication: { latestPublishedVersionId: "", latestPublishedAt: "" }
  };
  const updatedDraft = structuredClone(publishedConfig);
  updatedDraft.survey.title = "Updated draft";
  const secondDraft = {
    ...structuredClone(publishedConfig),
    surveyId: secondSurveyId,
    slug: "second-survey",
    publication: { latestPublishedVersionId: secondVersionId, latestPublishedAt: "2026-12-17T00:00:00Z" },
    respondentExperience: {
      opening: { enabled: true, purpose: "", estimatedMinutes: "", privacy: "" },
      thankYou: {
        enabled: true,
        title: "Terima kasih atas partisipasi Anda!",
        message: "Jawaban Anda berhasil kami terima. Masukan yang Anda berikan sangat berarti bagi kami dan akan membantu proses evaluasi serta perbaikan ke depannya. Terima kasih telah meluangkan waktu untuk berpartisipasi.",
        websiteUrl: "",
        websiteButtonLabel: "Kembali ke website"
      },
      whatsappFollowUp: {
        enabled: false,
        purpose: "Pesan terima kasih atau informasi tindak lanjut terkait survei ini.",
        consentText: "Saya bersedia menerima ucapan terima kasih atau informasi tindak lanjut melalui WhatsApp.",
        message: "Terima kasih telah berpartisipasi. Jawaban Anda sangat membantu kami.",
        phoneRequired: false
      }
    }
  };
  const secondSnapshot = {
    ...structuredClone(secondDraft),
    slug: "",
    publication: { latestPublishedVersionId: "", latestPublishedAt: "" }
  };
  delete secondSnapshot.respondentExperience;

  globalThis.fetch = async (url, options) => {
    const request = { url: String(url), options };
    requests.push(request);
    if (request.url.includes("/auth/v1/token?")) return response(sessionResponse());
    if (request.url.includes("/rest/v1/surveys?")) {
      return response([
        {
          id: surveyId,
          title: updatedDraft.survey.title,
          category: "academic",
          status: "published",
          public_slug: "test-survey",
          updated_at: "2026-12-18T00:00:00Z",
          latest_published_version_id: versionId,
          organization_id: organizationId,
          draft_config: updatedDraft
        },
        {
          id: secondSurveyId,
          title: secondDraft.survey.title,
          category: "academic",
          status: "published",
          public_slug: "second-survey",
          updated_at: "2026-12-18T00:00:00Z",
          latest_published_version_id: secondVersionId,
          organization_id: organizationId,
          draft_config: secondDraft
        }
      ]);
    }
    if (request.url.includes("/rest/v1/survey_versions?")) {
      return response([
        {
          id: versionId,
          version_number: 3,
          published_at: "2026-12-15T00:00:00Z",
          snapshot: publishedConfig
        },
        {
          id: secondVersionId,
          version_number: 1,
          published_at: "2026-12-16T00:00:00Z",
          snapshot: secondSnapshot
        }
      ]);
    }
    return response([]);
  };

  await OnlineApi.signIn("tester@example.test", "password");
  const surveys = await OnlineApi.listSurveys(organizationId);
  assert.equal(surveys[0].hasDraftChanges, true);
  assert.equal(surveys[0].latestVersionNumber, 3);
  assert.equal(surveys[1].hasDraftChanges, false);
  assert.equal(surveys[1].latestVersionNumber, 1);
  const versionRequest = requests.find(request => request.url.includes("/rest/v1/survey_versions?"));
  assert.match(versionRequest.url, /id=in/);
});

test("password recovery callback restores the session for password update", async () => {
  window.location.hash = "#access_token=recovery-access&refresh_token=recovery-refresh&expires_in=3600&type=recovery";
  globalThis.fetch = async (url, options) => {
    requests.push({ url: String(url), options });
    if (String(url).endsWith("/auth/v1/user")) {
      return response({ id: userId, email: "tester@example.test" });
    }
    return response({ id: userId });
  };

  const callback = await OnlineApi.consumeAuthCallback();
  assert.equal(callback.type, "recovery");
  await OnlineApi.setNewPassword("new-password");
  const update = requests.find(request => request.url.endsWith("/auth/v1/user") &&
    request.options.method === "PUT");
  assert.equal(JSON.parse(update.options.body).password, "new-password");
});

test("signup, recovery request, and logout use Supabase Auth endpoints", async () => {
  globalThis.fetch = async (url, options) => {
    requests.push({ url: String(url), options });
    if (String(url).includes("/auth/v1/signup")) {
      return response({ id: userId, email: "tester@example.test" });
    }
    if (String(url).includes("/auth/v1/token?")) return response(sessionResponse());
    return response(null);
  };

  const registration = await OnlineApi.signUp("tester@example.test", "password");
  assert.equal(registration.confirmationRequired, true);
  await OnlineApi.requestPasswordReset("tester@example.test");
  await OnlineApi.signIn("tester@example.test", "password");
  await OnlineApi.signOut();

  assert.equal(requests.some(request => request.url.includes("/auth/v1/signup?redirect_to=")), true);
  assert.equal(requests.some(request => request.url.includes("/auth/v1/recover?redirect_to=")), true);
  assert.equal(requests.some(request => request.url.endsWith("/auth/v1/logout")), true);
  assert.equal(storage.has("survei-app:supabase-session:v1"), false);
});

test("auth inputs and errors are mapped to safe Indonesian messages", async () => {
  let requestCount = 0;
  globalThis.fetch = async () => {
    requestCount += 1;
    return response({ message: "Invalid login credentials" }, 400);
  };

  assert.equal(OnlineApi.isValidEmail("tester@example.test"), true);
  assert.equal(OnlineApi.isValidEmail("bukan-email"), false);
  await assert.rejects(
    OnlineApi.signIn("bukan-email", "password"),
    /Format email belum benar\. Periksa kembali alamat email Anda\./
  );
  assert.equal(requestCount, 0);
  assert.equal(
    OnlineApi.authMessage(new Error("Invalid login credentials"), "signin"),
    "Email atau kata sandi tidak sesuai. Periksa kembali dan coba lagi."
  );
  assert.equal(
    OnlineApi.authMessage(new Error("User already registered"), "signup"),
    "Email ini sudah terdaftar. Silakan masuk atau gunakan fitur Lupa Kata Sandi."
  );
  assert.equal(
    OnlineApi.authMessage(new TypeError("Failed to fetch"), "recover"),
    "Koneksi bermasalah. Periksa internet Anda dan coba kembali."
  );
  assert.equal(
    OnlineApi.authMessage(new Error("Password should be at least 8 characters"), "reset"),
    "Kata sandi belum memenuhi ketentuan keamanan."
  );
});

test("response records include the real publication snapshot for question labels", async () => {
  globalThis.fetch = async (url, options) => {
    const request = { url: String(url), options };
    requests.push(request);
    if (request.url.includes("/auth/v1/token?")) return response(sessionResponse());
    if (request.url.includes("/rest/v1/responses?")) {
      return response([{
        id: "55555555-5555-4555-8555-555555555555",
        survey_id: surveyId,
        survey_version_id: versionId,
        answers: { "question-1": "Ya" },
        submitted_at: "2026-12-15T10:00:00Z"
      }]);
    }
    if (request.url.includes("/rest/v1/survey_versions?")) {
      return response([{
        id: versionId,
        version_number: 2,
        snapshot: {
          questions: [{ questionId: "question-1", title: "Apakah survei ini jelas?" }]
        }
      }]);
    }
    return response([]);
  };

  await OnlineApi.signIn("tester@example.test", "password");
  const rows = await OnlineApi.listResponses(surveyId);
  assert.equal(rows[0].version_number, 2);
  assert.equal(rows[0].snapshot.questions[0].title, "Apakah survei ini jelas?");
  const versionRequest = requests.find(request => request.url.includes("/rest/v1/survey_versions?"));
  assert.match(versionRequest.url, /snapshot/);
});

test("paged responses apply date and ID filters and retain each response's publication snapshot", async () => {
  const responseId = "55555555-5555-4555-8555-555555555555";
  globalThis.fetch = async (url, options) => {
    const request = { url: String(url), options };
    requests.push(request);
    if (request.url.includes("/auth/v1/token?")) return response(sessionResponse());
    if (request.url.includes("/rest/v1/responses?")) {
      return response([0, 1, 2].map(index => ({
        id: responseId,
        survey_id: surveyId,
        survey_version_id: versionId,
        answers: { "question-1": "Ya" },
        submitted_at: "2026-12-15T10:00:00Z"
      })));
    }
    if (request.url.includes("/rest/v1/survey_versions?")) {
      return response([{
        id: versionId,
        version_number: 4,
        snapshot: { questions: [{ questionId: "question-1", title: "Label versi empat" }] }
      }]);
    }
    return response([]);
  };

  await OnlineApi.signIn("tester@example.test", "password");
  const page = await OnlineApi.listResponsesPage(surveyId, {
    pageSize: 2,
    offset: 10,
    fromDate: "2026-12-01",
    toDate: "2026-12-31",
    responseId
  });
  assert.equal(page.items.length, 2);
  assert.equal(page.hasMore, true);
  assert.equal(page.items[0].snapshot.questions[0].title, "Label versi empat");
  const request = requests.find(item => item.url.includes("/rest/v1/responses?"));
  const query = new URL(request.url).searchParams;
  assert.equal(query.get("limit"), "3");
  assert.equal(query.get("survey_id"), `eq.${surveyId}`);
  assert.equal(query.get("id"), `eq.${responseId}`);
  assert.equal(query.get("select"), "id,survey_id,survey_version_id,answers,submitted_at");
  assert.doesNotMatch(query.get("select"), /verified_identity_hash|access_token_id/);
  assert.match(query.get("submitted_at"), /^gte\./);
  assert.match(query.get("and"), /^\(submitted_at\.lt\./);
  assert.equal(request.options.headers.Range, "10-12");
  assert.equal(request.options.headers["Accept-Profile"], "survei");
});

test("paged responses reject invalid ranges and surface server access errors", async () => {
  globalThis.fetch = async (url, options) => {
    requests.push({ url: String(url), options });
    if (String(url).includes("/auth/v1/token?")) return response(sessionResponse());
    return response({ message: "Access denied" }, 403);
  };

  await OnlineApi.signIn("tester@example.test", "password");
  await assert.rejects(
    OnlineApi.listResponsesPage(surveyId, { fromDate: "2026-02-30" }),
    /tanggal kalender yang valid/
  );
  await assert.rejects(
    OnlineApi.listResponsesPage(surveyId, { fromDate: "2026-12-20", toDate: "2026-12-01" }),
    /Tanggal mulai tidak boleh setelah tanggal akhir/
  );
  await assert.rejects(
    OnlineApi.listResponsesPage(surveyId, { responseId: "not-a-uuid" }),
    /ID respons harus berupa UUID/
  );
  await assert.rejects(
    OnlineApi.listResponsesPage(surveyId, {}),
    /Access denied/
  );
});

test("full response export walks every server page", async () => {
  const responseRow = index => ({
    id: `55555555-5555-4555-8555-${String(index).padStart(12, "0")}`,
    survey_id: surveyId,
    survey_version_id: versionId,
    answers: { "question-1": "Ya" },
    submitted_at: "2026-12-15T10:00:00Z"
  });
  let pageRequest = 0;
  globalThis.fetch = async (url, options) => {
    const request = { url: String(url), options };
    requests.push(request);
    if (request.url.includes("/auth/v1/token?")) return response(sessionResponse());
    if (request.url.includes("/rest/v1/responses?")) {
      pageRequest += 1;
      return response(pageRequest === 1
        ? Array.from({ length: 101 }, (_, index) => responseRow(index + 1))
        : [responseRow(101), responseRow(102)]);
    }
    if (request.url.includes("/rest/v1/survey_versions?")) {
      return response([{
        id: versionId,
        version_number: 1,
        snapshot: { questions: [{ questionId: "question-1", title: "Label" }] }
      }]);
    }
    return response([]);
  };

  await OnlineApi.signIn("tester@example.test", "password");
  const all = await OnlineApi.listAllResponses(surveyId, { fromDate: "2026-12-15" });
  assert.equal(all.length, 102);
  assert.equal(pageRequest, 2);
  const pageRequests = requests.filter(item => item.url.includes("/rest/v1/responses?"));
  assert.equal(new URL(pageRequests[0].url).searchParams.get("limit"), "101");
  assert.equal(pageRequests[1].options.headers.Range, "100-200");
});

test("dashboard response counts use an exact server count and retain available account name", async () => {
  globalThis.fetch = async (url, options) => {
    requests.push({ url: String(url), options });
    if (String(url).includes("/auth/v1/token?")) {
      return response({
        ...sessionResponse(),
        user: {
          ...sessionResponse().user,
          user_metadata: { full_name: "Test User" }
        }
      });
    }
    return response([{ id: "55555555-5555-4555-8555-555555555555" }], 200, {
      "content-range": "0-0/237"
    });
  };

  const user = await OnlineApi.signIn("tester@example.test", "password");
  assert.equal(user.name, "Test User");
  assert.equal((await OnlineApi.getUser()).name, "Test User");
  assert.equal(await OnlineApi.countResponses(surveyId), 237);
  const countRequest = requests.find(request => request.url.includes("/rest/v1/responses?"));
  assert.equal(countRequest.options.headers.Prefer, "count=exact");
  assert.equal(countRequest.options.headers.Range, "0-0");
  assert.equal(countRequest.options.headers["Accept-Profile"], "survei");
});

test("master admin access is checked through the authenticated survei schema", async () => {
  globalThis.fetch = async (url, options) => {
    const request = { url: String(url), options };
    requests.push(request);
    if (request.url.includes("/auth/v1/token?")) return response(sessionResponse());
    if (request.url.includes("/rest/v1/master_template_admins?")) {
      return response([{ user_id: userId }]);
    }
    return response([]);
  };

  await OnlineApi.signIn("tester@example.test", "password");
  assert.equal(await OnlineApi.isMasterTemplateAdmin(), true);
  const check = requests.find(request => request.url.includes("/rest/v1/master_template_admins?"));
  assert.match(check.url, new RegExp(`user_id=eq\\.${userId}`));
  assert.equal(check.options.headers["Accept-Profile"], "survei");
  assert.equal(check.options.headers.Authorization, "Bearer test-access-token");
});

test("missing Super Admin RPC is reported distinctly and keeps access denied", async () => {
  globalThis.fetch = async (url, options) => {
    const request = { url: String(url), options };
    requests.push(request);
    if (request.url.includes("/auth/v1/token?")) return response(sessionResponse(superAdminId));
    if (request.url.endsWith("/rpc/is_survey_super_admin")) {
      return response({
        code: "PGRST202",
        message: "Could not find the function in the schema cache."
      }, 404);
    }
    return response(null);
  };

  await OnlineApi.signIn("owner@example.test", "password");
  let rpcError;
  await assert.rejects(OnlineApi.isSuperAdmin(), error => {
    rpcError = error;
    return error.status === 404 && error.code === "SUPER_ADMIN_RPC_UNAVAILABLE";
  });
  assert.match(OnlineApi.authMessage(rpcError, "general"), /RPC is_survey_super_admin/);
  assert.match(OnlineApi.authMessage(rpcError, "general"), /tetap dibatasi/);
  assert.equal(requests.some(request =>
    request.url.endsWith("/rpc/is_survey_super_admin") &&
    request.options.headers.Authorization === "Bearer test-access-token"
  ), true);
});

test("master metadata list and writes require Super Admin and use explicit schema headers", async () => {
  globalThis.fetch = async (url, options) => {
    const request = { url: String(url), options };
    requests.push(request);
    if (request.url.includes("/auth/v1/token?")) return response(sessionResponse(superAdminId));
    if (request.url.endsWith("/rpc/is_survey_super_admin")) return response(true);
    if (request.url.includes("/rest/v1/master_templates?") && request.options.method === "GET") {
      return response([]);
    }
    if (request.url.includes("/rest/v1/master_templates?") && request.options.method === "POST") {
      return response([{ id: masterTemplateId, status: "draft" }]);
    }
    if (request.url.includes("/rest/v1/master_templates?") && request.options.method === "PATCH") {
      return response([{ id: masterTemplateId, status: "review" }]);
    }
    return response(null);
  };

  await OnlineApi.signIn("owner@example.test", "password");
  assert.deepEqual(await OnlineApi.listMasterTemplatesForSuperAdmin(), []);
  const metadata = {
    code: "SURVEI-UJI",
    name: "Template Uji",
    category: "academic",
    description: "Deskripsi singkat.",
    complexity: "intermediate",
    thumbnail_url: ""
  };
  assert.equal((await OnlineApi.saveMasterTemplateMetadata(metadata)).status, "draft");
  assert.equal((await OnlineApi.saveMasterTemplateMetadata(metadata, masterTemplateId)).status, "review");

  const list = requests.find(request =>
    request.url.includes("/rest/v1/master_templates?") && request.options.method === "GET"
  );
  assert.equal(list.options.headers["Accept-Profile"], "survei");
  const insert = requests.find(request => request.options.method === "POST" &&
    request.url.includes("/rest/v1/master_templates?"));
  assert.equal(insert.options.headers["Content-Profile"], "survei");
  assert.equal(insert.options.headers["Prefer"], "return=representation");
  assert.deepEqual(JSON.parse(insert.options.body), {
    ...metadata,
    thumbnail_url: null,
    status: "draft",
    created_by: superAdminId
  });
  const update = requests.find(request => request.options.method === "PATCH" &&
    request.url.includes("/rest/v1/master_templates?"));
  assert.equal(update.options.headers["Content-Profile"], "survei");
  assert.equal(JSON.parse(update.options.body).updated_by, superAdminId);
  assert.equal(requests.some(request => request.url.includes("/rest/v1/master_template_versions")), false);
});

test("Super Admin master list includes active version and question count", async () => {
  const config = masterConfig();
  globalThis.fetch = async (url, options) => {
    const request = { url: String(url), options };
    requests.push(request);
    if (request.url.includes("/auth/v1/token?")) return response(sessionResponse(superAdminId));
    if (request.url.endsWith("/rpc/is_survey_super_admin")) return response(true);
    if (request.url.includes("/rest/v1/master_templates?")) {
      return response([{
        id: masterTemplateId,
        code: "M-TEST",
        status: "draft",
        current_version_id: versionId
      }]);
    }
    if (request.url.includes("/rest/v1/master_template_versions?")) {
      return response([{
        id: versionId,
        template_id: masterTemplateId,
        version_number: 3,
        config
      }]);
    }
    return response([]);
  };

  await OnlineApi.signIn("owner@example.test", "password");
  const [template] = await OnlineApi.listMasterTemplatesWithVersionSummaryForSuperAdmin();
  assert.equal(template.current_version_number, 3);
  assert.equal(template.question_count, 1);
  const versionRequest = requests.find(request =>
    request.url.includes("/rest/v1/master_template_versions?")
  );
  assert.equal(new URL(versionRequest.url).searchParams.get("id"), `in.(${versionId})`);
  assert.equal(versionRequest.options.headers["Accept-Profile"], "survei");
});

test("saving a Master rejects invalid Builder v2 config before database writes", async () => {
  globalThis.fetch = async (url, options) => {
    requests.push({ url: String(url), options });
    return response([]);
  };

  await assert.rejects(
    OnlineApi.saveMasterTemplateVersion(masterTemplateId, {
      schemaVersion: 2,
      questions: [{ questionId: "question-1" }]
    }),
    /Config|config|survei|Survei/
  );
  assert.equal(requests.length, 0);
});

test("saving a Master config appends a version and updates only draft current_version_id", async () => {
  const config = masterConfig();
  const savedVersionId = "66666666-6666-4666-8666-666666666666";
  globalThis.fetch = async (url, options) => {
    const request = { url: String(url), options };
    requests.push(request);
    if (request.url.includes("/auth/v1/token?")) return response(sessionResponse(superAdminId));
    if (request.url.endsWith("/rpc/is_survey_super_admin")) return response(true);
    if (request.url.includes("/rest/v1/master_templates?") && request.options.method === "GET") {
      return response([{ id: masterTemplateId, status: "draft", current_version_id: null }]);
    }
    if (request.url.includes("/rest/v1/master_template_versions?") && request.options.method === "GET") {
      return response([{ version_number: 1 }]);
    }
    if (request.url.includes("/rest/v1/master_template_versions?") && request.options.method === "POST") {
      return response([{
        id: savedVersionId,
        template_id: masterTemplateId,
        version_number: 2,
        config
      }]);
    }
    if (request.url.includes("/rest/v1/master_templates?") && request.options.method === "PATCH") {
      return response([{
        id: masterTemplateId,
        status: "draft",
        current_version_id: savedVersionId
      }]);
    }
    return response([]);
  };

  await OnlineApi.signIn("owner@example.test", "password");
  const version = await OnlineApi.saveMasterTemplateVersion(
    masterTemplateId,
    config,
    "Pembaruan indikator."
  );
  assert.equal(version.version_number, 2);
  const insert = requests.find(request =>
    request.url.includes("/rest/v1/master_template_versions?") && request.options.method === "POST"
  );
  assert.equal(insert.options.headers["Content-Profile"], "survei");
  assert.equal(insert.options.headers.Prefer, "return=representation");
  assert.deepEqual(JSON.parse(insert.options.body), {
    template_id: masterTemplateId,
    version_number: 2,
    config,
    change_notes: "Pembaruan indikator.",
    created_by: superAdminId
  });
  const pointerUpdate = requests.find(request =>
    request.url.includes("/rest/v1/master_templates?") && request.options.method === "PATCH"
  );
  assert.equal(JSON.parse(pointerUpdate.options.body).current_version_id, savedVersionId);
  assert.equal(new URL(pointerUpdate.url).searchParams.get("status"), "eq.draft");
});

test("publishing selects an existing config version and archiving keeps status soft", async () => {
  const config = masterConfig();
  globalThis.fetch = async (url, options) => {
    const request = { url: String(url), options };
    requests.push(request);
    if (request.url.includes("/auth/v1/token?")) return response(sessionResponse(superAdminId));
    if (request.url.endsWith("/rpc/is_survey_super_admin")) return response(true);
    if (request.url.includes("/rest/v1/master_template_versions?")) {
      return response([{
        id: versionId,
        template_id: masterTemplateId,
        version_number: 4,
        config
      }]);
    }
    if (request.url.includes("/rest/v1/master_templates?") && request.options.method === "PATCH") {
      const body = JSON.parse(request.options.body);
      return response([{
        id: masterTemplateId,
        status: body.status,
        current_version_id: body.current_version_id || versionId
      }]);
    }
    return response([]);
  };

  await OnlineApi.signIn("owner@example.test", "password");
  const published = await OnlineApi.publishMasterTemplate(masterTemplateId, versionId);
  assert.equal(published.status, "published");
  assert.equal(published.current_version_id, versionId);
  const archived = await OnlineApi.archiveMasterTemplate(masterTemplateId);
  assert.equal(archived.status, "archived");
  assert.equal(requests.filter(request =>
    request.url.includes("/rest/v1/master_templates?") && request.options.method === "PATCH"
  ).length, 2);
  assert.equal(requests.some(request => request.options.method === "DELETE"), false);
});

test("public master catalog reads only published metadata from survei", async () => {
  const template = {
    id: masterTemplateId,
    code: "MITRA-AUTO",
    name: "Mitra Auto",
    status: "published",
    current_version_id: versionId
  };
  globalThis.fetch = async (url, options) => {
    requests.push({ url: String(url), options });
    return response([template]);
  };

  assert.deepEqual(await OnlineApi.listPublishedMasterTemplates(), [template]);
  const request = requests[0];
  const query = new URL(request.url).searchParams;
  assert.equal(query.get("status"), "eq.published");
  assert.equal(query.get("select").includes("current_version_id"), true);
  assert.equal(request.options.headers["Accept-Profile"], "survei");
  assert.equal(request.options.headers.Authorization, undefined);
});

test("active Master version is fetched by both IDs and requires schemaVersion 2", async () => {
  const config = {
    schemaVersion: 2,
    surveyId,
    survey: { title: "Master Uji" },
    questions: [{ questionId: "q-1", title: "Pertanyaan uji" }]
  };
  globalThis.fetch = async (url, options) => {
    requests.push({ url: String(url), options });
    return response([{ id: versionId, template_id: masterTemplateId, config }]);
  };

  assert.deepEqual(
    await OnlineApi.getMasterTemplateVersion(masterTemplateId, versionId),
    config
  );
  const request = requests[0];
  const query = new URL(request.url).searchParams;
  assert.equal(query.get("id"), `eq.${versionId}`);
  assert.equal(query.get("template_id"), `eq.${masterTemplateId}`);
  assert.equal(request.options.headers["Accept-Profile"], "survei");

  globalThis.fetch = async () => response([{
    id: versionId,
    template_id: masterTemplateId,
    config: { schemaVersion: 1, questions: [] }
  }]);
  await assert.rejects(OnlineApi.getMasterTemplateVersion(masterTemplateId, versionId), /schemaVersion 2/);

  globalThis.fetch = async () => response([{
    id: versionId,
    template_id: masterTemplateId,
    config: {
      schemaVersion: 2,
      questions: [{ questionId: "same" }, { questionId: "same" }]
    }
  }]);
  await assert.rejects(OnlineApi.getMasterTemplateVersion(masterTemplateId, versionId), /duplikat/);

  globalThis.fetch = async () => response([]);
  await assert.rejects(OnlineApi.getMasterTemplateVersion(masterTemplateId, versionId), /tidak ditemukan/);
});

test("Master Admin membership does not grant master metadata writes", async () => {
  globalThis.fetch = async (url, options) => {
    const request = { url: String(url), options };
    requests.push(request);
    if (request.url.includes("/auth/v1/token?")) return response(sessionResponse());
    if (request.url.endsWith("/rpc/is_survey_super_admin")) return response(false);
    if (request.url.includes("/rest/v1/master_template_admins?")) {
      return response([{ user_id: userId }]);
    }
    if (request.url.includes("/rest/v1/master_templates?") && request.options.method === "GET") {
      return response([]);
    }
    return response([]);
  };

  await OnlineApi.signIn("tester@example.test", "password");
  assert.deepEqual(await OnlineApi.listMasterTemplates(), []);
  await assert.rejects(
    OnlineApi.listMasterTemplatesForSuperAdmin(),
    error => error.status === 403
  );
  await assert.rejects(
    OnlineApi.saveMasterTemplateMetadata({
      code: "SURVEI-UJI",
      name: "Template Uji",
      category: "academic",
      description: "",
      complexity: "simple",
      thumbnail_url: ""
    }),
    error => error.status === 403
  );
  await assert.rejects(
    OnlineApi.saveMasterTemplateVersion(masterTemplateId, masterConfig()),
    error => error.status === 403
  );
  await assert.rejects(
    OnlineApi.publishMasterTemplate(masterTemplateId, versionId),
    error => error.status === 403
  );
  await assert.rejects(
    OnlineApi.archiveMasterTemplate(masterTemplateId),
    error => error.status === 403
  );
  assert.equal(requests.some(request =>
    request.url.includes("/rest/v1/master_templates?") && request.options.method !== "GET"
  ), false);
  assert.equal(requests.some(request =>
    request.url.includes("/rest/v1/master_template_versions?") && request.options.method !== "GET"
  ), false);
});

test("banner catalog reads authenticated metadata and validates category filters", async () => {
  const banner = {
    id: "66666666-6666-4666-8666-666666666666",
    name: "Banner uji",
    category: "business",
    description: "Untuk pengujian.",
    image_path: `user/${userId}/66666666-6666-4666-8666-666666666666.png`,
    image_url: "https://project.supabase.co/storage/v1/object/public/survey-banners/" +
      `user/${userId}/66666666-6666-4666-8666-666666666666.png`,
    source: "user_upload",
    owner_id: userId,
    is_active: true,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z"
  };
  globalThis.fetch = async (url, options) => {
    requests.push({ url: String(url), options });
    if (String(url).includes("/auth/v1/token?")) return response(sessionResponse());
    if (String(url).includes("/rest/v1/survey_banners?")) return response([banner]);
    return response(null);
  };

  await OnlineApi.signIn("tester@example.test", "password");
  assert.deepEqual(await OnlineApi.listSurveyBanners("business"), [banner]);
  assert.deepEqual(await OnlineApi.getSurveyBanner(banner.id), banner);
  const request = requests.find(item => item.url.includes("/rest/v1/survey_banners?"));
  const query = new URL(request.url).searchParams;
  assert.equal(query.get("category"), "eq.business");
  assert.equal(query.get("is_active"), "eq.true");
  assert.equal(request.options.headers["Accept-Profile"], "survei");
  assert.equal(request.options.headers.Authorization, "Bearer test-access-token");
  await assert.rejects(OnlineApi.listSurveyBanners("invalid"), /kategori banner yang valid/);
});

test("banner catalog remains optional for local-only draft sessions", async () => {
  assert.deepEqual(await OnlineApi.listSurveyBanners(), []);
  assert.deepEqual(await OnlineApi.listPublishedSurveyBanners(), []);
  assert.equal(requests.length, 0);
});

test("Builder banner catalog filters for active built-in assets", async () => {
  const banner = {
    id: "66666666-6666-4666-8666-666666666666",
    name: "Banner master",
    category: "business",
    description: "Banner aktif.",
    image_path: "builtin/66666666-6666-4666-8666-666666666666.png",
    image_url: "https://project.supabase.co/storage/v1/object/public/survey-banners/" +
      "builtin/66666666-6666-4666-8666-666666666666.png",
    source: "builtin",
    owner_id: null,
    is_active: true,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z"
  };
  globalThis.fetch = async (url, options) => {
    requests.push({ url: String(url), options });
    if (String(url).includes("/auth/v1/token?")) return response(sessionResponse());
    if (String(url).includes("/rest/v1/survey_banners?")) return response([banner]);
    return response(null);
  };
  await OnlineApi.signIn("tester@example.test", "password");

  assert.deepEqual(await OnlineApi.listPublishedSurveyBanners(), [banner]);
  const query = new URL(requests.find(request =>
    request.url.includes("/rest/v1/survey_banners?")
  ).url).searchParams;
  assert.equal(query.get("source"), "eq.builtin");
  assert.equal(query.get("is_active"), "eq.true");
});

test("banner upload stores image bytes and matching metadata using the current session", async () => {
  let inserted;
  globalThis.fetch = async (url, options) => {
    const request = { url: String(url), options };
    requests.push(request);
    if (request.url.includes("/auth/v1/token?")) return response(sessionResponse());
    if (request.url.includes("/storage/v1/object/survey-banners/")) return response({});
    if (request.url.includes("/rest/v1/survey_banners?") && request.options.method === "POST") {
      inserted = JSON.parse(request.options.body);
      return response([{
        ...inserted,
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:00:00Z"
      }]);
    }
    return response(null);
  };

  await OnlineApi.signIn("tester@example.test", "password");
  const file = new Blob([Uint8Array.of(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)], {
    type: "image/png"
  });
  Object.defineProperty(file, "name", { value: "banner.png" });
  const uploaded = await OnlineApi.uploadSurveyBanner(file, {
    name: "Banner uji",
    category: "business",
    description: "Deskripsi"
  });
  const storageRequest = requests.find(request => request.url.includes("/storage/v1/object/survey-banners/"));
  const metadataRequest = requests.find(request =>
    request.url.includes("/rest/v1/survey_banners?") && request.options.method === "POST"
  );
  assert.equal(storageRequest.options.method, "POST");
  assert.equal(storageRequest.options.body, file);
  assert.equal(storageRequest.options.headers["Content-Type"], "image/png");
  assert.equal(storageRequest.options.headers.Authorization, "Bearer test-access-token");
  assert.equal(inserted.owner_id, userId);
  assert.equal(inserted.source, "user_upload");
  assert.match(inserted.image_path, new RegExp(`^user/${userId}/`));
  assert.equal(inserted.image_url,
    `https://project.supabase.co/storage/v1/object/public/survey-banners/${inserted.image_path}`);
  assert.equal(metadataRequest.options.headers["Content-Profile"], "survei");
  assert.equal(uploaded.id, inserted.id);
});

test("banner metadata failure does not issue a physical Storage delete", async () => {
  globalThis.fetch = async (url, options) => {
    const request = { url: String(url), options };
    requests.push(request);
    if (request.url.includes("/auth/v1/token?")) return response(sessionResponse());
    if (request.url.includes("/storage/v1/object/survey-banners/")) return response({});
    if (request.url.includes("/rest/v1/survey_banners?") && request.options.method === "POST") {
      return response({ message: "metadata insert failed" }, 500);
    }
    return response(null);
  };

  await OnlineApi.signIn("tester@example.test", "password");
  const file = new Blob([Uint8Array.of(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)], {
    type: "image/png"
  });
  Object.defineProperty(file, "name", { value: "banner.png" });
  await assert.rejects(
    OnlineApi.uploadSurveyBanner(file, {
      name: "Banner uji",
      category: "business"
    }),
    /File sudah terunggah dan tetap berada di Storage/
  );
  assert.equal(requests.some(request =>
    request.url.includes("/storage/v1/object/survey-banners") && request.options.method === "DELETE"
  ), false);
});

test("banner deletion deactivates catalog metadata and preserves referenced Storage objects", async () => {
  const banner = {
    id: "77777777-7777-4777-8777-777777777777",
    name: "Banner tersimpan",
    category: "business",
    description: "",
    image_path: `user/${userId}/77777777-7777-4777-8777-777777777777.png`,
    image_url: "https://project.supabase.co/storage/v1/object/public/survey-banners/" +
      `user/${userId}/77777777-7777-4777-8777-777777777777.png`,
    source: "user_upload",
    owner_id: userId,
    is_active: true,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z"
  };
  globalThis.fetch = async (url, options) => {
    const request = { url: String(url), options };
    requests.push(request);
    if (request.url.includes("/auth/v1/token?")) return response(sessionResponse());
    if (request.url.includes("/rest/v1/survey_banners?") && request.options.method === "GET") {
      return response([banner]);
    }
    if (request.url.includes("/rest/v1/survey_banners?") && request.options.method === "PATCH") {
      return response([{ ...banner, is_active: false }]);
    }
    return response(null);
  };

  await OnlineApi.signIn("tester@example.test", "password");
  const result = await OnlineApi.deleteSurveyBanner(banner.id);
  assert.equal(result.is_active, false);
  assert.equal(result.storageDeleted, false);
  assert.equal(requests.some(request => request.url.includes("/storage/v1/object/survey-banners")), false);
  const update = requests.find(request => request.options.method === "PATCH");
  assert.deepEqual(JSON.parse(update.options.body), { is_active: false });
});

test("Master Admin membership does not grant built-in banner management", async () => {
  globalThis.fetch = async (url, options) => {
    const request = { url: String(url), options };
    requests.push(request);
    if (request.url.includes("/auth/v1/token?")) return response(sessionResponse());
    if (request.url.endsWith("/rpc/is_survey_super_admin")) return response(false);
    if (request.url.includes("/rest/v1/master_template_admins?")) {
      return response([{ user_id: userId }]);
    }
    return response(null);
  };

  await OnlineApi.signIn("tester@example.test", "password");
  assert.equal(await OnlineApi.isMasterTemplateAdmin(), true);
  assert.equal(await OnlineApi.isSuperAdmin(), false);
  await assert.rejects(OnlineApi.listAllSurveyBannersForSuperAdmin(), error => error.status === 403);
  await assert.rejects(OnlineApi.updateSurveyBanner(
    "99999999-9999-4999-8999-999999999999",
    { name: "Tidak boleh", category: "business", description: "" }
  ), error => error.status === 403);
  await assert.rejects(
    OnlineApi.setSurveyBannerActive("99999999-9999-4999-8999-999999999999", false),
    error => error.status === 403
  );
  const file = new Blob([Uint8Array.of(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)], {
    type: "image/png"
  });
  Object.defineProperty(file, "name", { value: "banner.png" });
  await assert.rejects(
    OnlineApi.uploadSurveyBanner(file, {
      name: "Banner bawaan",
      category: "universal",
      source: "builtin"
    }),
    error => error.status === 403
  );
  assert.equal(requests.some(request => request.url.includes("/storage/v1/object/")), false);
  assert.equal(requests.some(request => request.url.includes("/rest/v1/survey_banners?")), false);
});

test("Super Admin manages built-in banners without Master Admin membership", async () => {
  let inserted;
  const banner = {
    id: "99999999-9999-4999-8999-999999999999",
    name: "Banner lama",
    category: "universal",
    description: "Lama",
    image_path: "builtin/99999999-9999-4999-8999-999999999999.png",
    image_url: "https://project.supabase.co/storage/v1/object/public/survey-banners/" +
      "builtin/99999999-9999-4999-8999-999999999999.png",
    source: "builtin",
    owner_id: null,
    is_active: true,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z"
  };
  globalThis.fetch = async (url, options) => {
    const request = { url: String(url), options };
    requests.push(request);
    if (request.url.includes("/auth/v1/token?")) {
      return response(sessionResponse(superAdminId));
    }
    if (request.url.endsWith("/rpc/is_survey_super_admin")) return response(true);
    if (request.url.includes("/storage/v1/object/survey-banners/")) return response({});
    if (request.url.includes("/rest/v1/survey_banners?") && request.options.method === "GET") {
      return response([banner]);
    }
    if (request.url.includes("/rest/v1/survey_banners?") && request.options.method === "POST") {
      inserted = JSON.parse(request.options.body);
      return response([{
        ...inserted,
        created_at: "2026-01-01T00:00:00Z",
        updated_at: "2026-01-01T00:00:00Z"
      }]);
    }
    if (request.url.includes("/rest/v1/survey_banners?") && request.options.method === "PATCH") {
      return response([{ ...banner, ...JSON.parse(request.options.body) }]);
    }
    return response(null);
  };
  await OnlineApi.signIn("owner@example.test", "password");

  assert.equal((await OnlineApi.listAllSurveyBannersForSuperAdmin())[0].id, banner.id);
  assert.equal((await OnlineApi.updateSurveyBanner(banner.id, {
    name: "Banner baru",
    category: "business",
    description: "Deskripsi baru"
  })).name, "Banner baru");
  assert.equal((await OnlineApi.setSurveyBannerActive(banner.id, false)).is_active, false);
  const file = new Blob([Uint8Array.of(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)], {
    type: "image/png"
  });
  Object.defineProperty(file, "name", { value: "banner-master.png" });
  const uploaded = await OnlineApi.uploadSurveyBanner(file, {
    name: "Banner master baru",
    category: "universal",
    description: "Bawaan aplikasi",
    source: "builtin"
  });
  assert.equal(uploaded.source, "builtin");
  assert.equal(inserted.owner_id, null);
  assert.match(inserted.image_path, /^builtin\//);
  assert.equal(requests.some(request =>
    request.url.includes("/rest/v1/master_template_admins?")
  ), false);
  const superAdminCheck = requests.find(request =>
    request.url.endsWith("/rpc/is_survey_super_admin")
  );
  assert.equal(superAdminCheck.options.headers["Accept-Profile"], "survei");
  assert.equal(superAdminCheck.options.headers["Content-Profile"], "survei");
  const patches = requests.filter(request =>
    request.url.includes("/rest/v1/survey_banners?") && request.options.method === "PATCH"
  );
  assert.deepEqual(JSON.parse(patches[0].options.body), {
    name: "Banner baru",
    category: "business",
    description: "Deskripsi baru"
  });
  assert.deepEqual(JSON.parse(patches[1].options.body), { is_active: false });
});

test("banner owner isolation prevents delete attempts for another user's row", async () => {
  globalThis.fetch = async (url, options) => {
    const request = { url: String(url), options };
    requests.push(request);
    if (request.url.includes("/auth/v1/token?")) return response(sessionResponse());
    if (request.url.includes("/rest/v1/survey_banners?")) return response([]);
    return response(null);
  };

  await OnlineApi.signIn("tester@example.test", "password");
  await assert.rejects(
    OnlineApi.deleteSurveyBanner("88888888-8888-4888-8888-888888888888"),
    /tidak ditemukan atau akses ditolak/
  );
  assert.equal(requests.some(request =>
    request.url.includes("/rest/v1/survey_banners?") && request.options.method === "PATCH"
  ), false);
  assert.equal(requests.some(request => request.url.includes("/storage/v1/object/")), false);
});

test("banner upload rejects file contents that do not match the declared image type", async () => {
  globalThis.fetch = async (url, options) => {
    requests.push({ url: String(url), options });
    if (String(url).includes("/auth/v1/token?")) return response(sessionResponse());
    return response(null);
  };

  await OnlineApi.signIn("tester@example.test", "password");
  const file = new Blob(["not-an-image"], { type: "image/png" });
  Object.defineProperty(file, "name", { value: "invalid.png" });
  await assert.rejects(
    OnlineApi.uploadSurveyBanner(file, {
      name: "Tidak valid",
      category: "universal"
    }),
    /Isi file tidak sesuai/
  );
  assert.equal(requests.some(request => request.url.includes("/storage/v1/object/")), false);
});
