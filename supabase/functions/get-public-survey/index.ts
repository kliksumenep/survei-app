import {
  assertSlug,
  callRpc,
  handleJson,
  HttpError,
  isRecord,
  validateSurveyConfig
} from "../_shared/http.ts";

Deno.serve(request => handleJson(request, 1024, async body => {
  const slug = assertSlug(body.slug);
  const result = await callRpc("get_public_survey_by_slug", { p_slug: slug });
  if (!isRecord(result) || !isRecord(result.config)) {
    throw new HttpError(404, "not_found", "Survei Published tidak ditemukan.");
  }
  validateSurveyConfig(result.config);
  return result;
}));
