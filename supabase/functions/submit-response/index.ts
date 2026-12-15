import {
  assertSlug,
  callRpc,
  handleJson,
  HttpError,
  isRecord,
  requestFingerprint,
  sha256,
  validateAnswers
} from "../_shared/http.ts";

Deno.serve(request => handleJson(request, 131_072, async (body, currentRequest) => {
  const slug = assertSlug(body.slug);
  if (typeof body.versionNumber !== "number" || !Number.isInteger(body.versionNumber) || body.versionNumber < 1) {
    throw new HttpError(400, "invalid_version", "versionNumber harus berupa bilangan bulat positif.");
  }
  const versionNumber = body.versionNumber;
  if (!isRecord(body.answers)) throw new HttpError(400, "invalid_answers", "Jawaban harus berupa objek.");

  const published = await callRpc("get_public_survey_version", {
    p_slug: slug,
    p_version_number: versionNumber
  });
  if (!isRecord(published) || !isRecord(published.config)) {
    throw new HttpError(404, "not_found", "Versi survei tidak ditemukan atau tidak lagi dapat menerima jawaban.");
  }
  validateAnswers(published.config, body.answers);

  const questions = published.config.questions;
  if (!Array.isArray(questions)) {
    throw new HttpError(502, "invalid_database_response", "Snapshot tidak berisi daftar pertanyaan.");
  }
  for (const question of questions) {
    if (!isRecord(question) || question.type !== "datetimeupload") continue;
    const answer = body.answers[String(question.questionId)];
    if (isRecord(answer) && typeof answer.file === "string" && answer.file.trim()) {
      throw new HttpError(422, "uploads_disabled", "Unggah berkas belum diaktifkan; kirim jawaban tanggal dan waktu saja.");
    }
  }

  let tokenHash: string | null = null;
  if (body.accessToken !== undefined) {
    if (typeof body.accessToken !== "string" || body.accessToken.length < 16 || body.accessToken.length > 256) {
      throw new HttpError(400, "invalid_token", "accessToken tidak valid.");
    }
    tokenHash = `\\x${await sha256(body.accessToken)}`;
  }

  const responseId = await callRpc("record_public_response", {
    p_slug: slug,
    p_version_number: versionNumber,
    p_answers: body.answers,
    p_access_token_hash: tokenHash,
    p_client_fingerprint: `\\x${await requestFingerprint(currentRequest)}`
  });
  if (typeof responseId !== "string") {
    throw new HttpError(502, "invalid_database_response", "Respons penyimpanan dari database tidak valid.");
  }
  return { submitted: true };
}));
