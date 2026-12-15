import {
  assertOrganizationRole,
  assertSlug,
  assertUuid,
  callRpc,
  HttpError,
  handleJson,
  isRecord,
  readRows,
  requireUser,
  validateSurveyConfig
} from "../_shared/http.ts";

Deno.serve(request => handleJson(request, 2_100_000, async (body, currentRequest) => {
  const user = await requireUser(currentRequest);
  const organizationId = assertUuid(body.organizationId, "organizationId");
  const slug = assertSlug(body.slug);
  if (!isRecord(body.config)) throw new HttpError(400, "invalid_config", "config harus berupa objek.");
  const config = structuredClone(body.config);
  validateSurveyConfig(config);
  const surveyId = assertUuid(config.surveyId, "config.surveyId");
  if (!Array.isArray(config.questions) || !config.questions.length) {
    throw new HttpError(422, "invalid_questions", "Tambahkan minimal satu pertanyaan sebelum mempublikasikan.");
  }
  config.slug = slug;

  const memberships = await readRows(
    "organization_memberships",
    `organization_id=eq.${organizationId}&user_id=eq.${user.id}&select=role`
  );
  assertOrganizationRole(memberships, ["owner", "admin"]);

  await callRpc("save_survey_draft_for_user", {
    p_survey_id: surveyId,
    p_organization_id: organizationId,
    p_user_id: user.id,
    p_config: config
  });
  const result = await callRpc("publish_survey_for_user", {
    p_survey_id: surveyId,
    p_user_id: user.id,
    p_slug: slug
  });
  if (!isRecord(result) || typeof result.versionNumber !== "number") {
    throw new HttpError(502, "invalid_database_response", "Respons publikasi dari database tidak valid.");
  }
  return {
    slug,
    versionNumber: result.versionNumber,
    publishedAt: result.publishedAt,
    publicPath: `/s/${slug}`
  };
}));
