import {
  assertUuid,
  callRpc,
  handleJson,
  requireUser
} from "../_shared/http.ts";

Deno.serve(request => handleJson(request, 1024, async (body, currentRequest) => {
  const user = await requireUser(currentRequest);
  const surveyId = assertUuid(body.surveyId, "surveyId");
  const rows = await callRpc("list_responses_for_user", {
    p_survey_id: surveyId,
    p_user_id: user.id
  });
  return Array.isArray(rows) ? rows : [];
}));
