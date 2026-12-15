import {
  assertOrganizationRole,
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
  if (!isRecord(body.config)) throw new HttpError(400, "invalid_config", "config harus berupa objek.");
  const config = body.config;
  validateSurveyConfig(config);
  const surveyId = assertUuid(config.surveyId, "config.surveyId");

  const memberships = await readRows(
    "organization_memberships",
    `organization_id=eq.${organizationId}&user_id=eq.${user.id}&select=role`
  );
  assertOrganizationRole(memberships, ["owner", "admin", "editor"]);

  await callRpc("save_survey_draft_for_user", {
    p_survey_id: surveyId,
    p_organization_id: organizationId,
    p_user_id: user.id,
    p_config: config
  });
  return { surveyId, saved: true };
}));
