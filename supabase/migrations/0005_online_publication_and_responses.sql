BEGIN;

ALTER TABLE survei.surveys
  ALTER COLUMN category DROP NOT NULL,
  ADD COLUMN slug text;

ALTER TABLE survei.surveys
  ADD CONSTRAINT surveys_slug_format CHECK (
    slug IS NULL OR (
      char_length(slug) BETWEEN 3 AND 60
      AND slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
    )
  );

CREATE UNIQUE INDEX surveys_slug_unique
  ON survei.surveys (slug)
  WHERE slug IS NOT NULL;

CREATE UNIQUE INDEX responses_one_per_access_token
  ON survei.responses (survey_id, access_token_id)
  WHERE access_token_id IS NOT NULL;

CREATE UNIQUE INDEX responses_one_per_verified_identity
  ON survei.responses (survey_id, verified_identity_hash)
  WHERE verified_identity_hash IS NOT NULL;

CREATE TABLE survei.response_rate_limits (
  window_start timestamptz NOT NULL,
  survey_slug text NOT NULL,
  client_fingerprint bytea NOT NULL,
  request_count integer NOT NULL,
  CONSTRAINT response_rate_limits_fingerprint_length CHECK (octet_length(client_fingerprint) = 32),
  CONSTRAINT response_rate_limits_count_positive CHECK (request_count > 0),
  CONSTRAINT response_rate_limits_window_key UNIQUE (window_start, survey_slug, client_fingerprint)
);

CREATE INDEX response_rate_limits_window_idx
  ON survei.response_rate_limits (window_start);

ALTER TABLE survei.response_rate_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE survei.response_rate_limits FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE
  survei.organization_memberships,
  survei.organizations,
  survei.surveys
TO service_role;

CREATE OR REPLACE FUNCTION survei.save_survey_draft_for_user(
  p_survey_id uuid,
  p_organization_id uuid,
  p_user_id uuid,
  p_config jsonb
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_organization_id uuid;
  v_status text;
  v_title text;
BEGIN
  IF p_survey_id IS NULL OR p_organization_id IS NULL OR p_user_id IS NULL THEN
    RAISE EXCEPTION 'Survey, organization, and user IDs are required.'
      USING ERRCODE = '22023';
  END IF;

  IF jsonb_typeof(p_config) IS DISTINCT FROM 'object'
     OR p_config->>'schemaVersion' IS DISTINCT FROM '2'
     OR p_config->>'surveyId' IS DISTINCT FROM p_survey_id::text
     OR jsonb_typeof(p_config->'survey') IS DISTINCT FROM 'object'
     OR jsonb_typeof(p_config->'questions') IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'A valid schema v2 survey configuration is required.'
      USING ERRCODE = '22023';
  END IF;

  v_title := btrim(p_config->'survey'->>'title');
  IF v_title IS NULL OR char_length(v_title) NOT BETWEEN 1 AND 240 THEN
    RAISE EXCEPTION 'Survey title must contain 1 to 240 characters.'
      USING ERRCODE = '22023';
  END IF;

  IF octet_length(p_config::text) > 2000000 THEN
    RAISE EXCEPTION 'Survey configuration exceeds the 2 MB limit.'
      USING ERRCODE = '22023';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM survei.organization_memberships AS membership
    WHERE membership.organization_id = p_organization_id
      AND membership.user_id = p_user_id
      AND membership.role IN ('owner', 'admin', 'editor')
  ) THEN
    RAISE EXCEPTION 'User is not allowed to edit surveys in this organization.'
      USING ERRCODE = '42501';
  END IF;

  INSERT INTO survei.profiles (id)
  VALUES (p_user_id)
  ON CONFLICT (id) DO NOTHING;

  SELECT survey.organization_id, survey.status
  INTO v_organization_id, v_status
  FROM survei.surveys AS survey
  WHERE survey.id = p_survey_id
  FOR UPDATE;

  IF FOUND THEN
    IF v_organization_id <> p_organization_id THEN
      RAISE EXCEPTION 'A survey cannot be moved to another organization.'
        USING ERRCODE = '42501';
    END IF;
    IF v_status IN ('closed', 'archived') THEN
      RAISE EXCEPTION 'Closed or archived surveys cannot be edited.'
        USING ERRCODE = '55000';
    END IF;

    UPDATE survei.surveys
    SET title = v_title,
        description = coalesce(p_config->'survey'->>'description', ''),
        draft_config = p_config,
        updated_at = now()
    WHERE id = p_survey_id;
  ELSE
    INSERT INTO survei.surveys (
      id,
      organization_id,
      title,
      description,
      category,
      status,
      identity_mode,
      duplicate_policy,
      draft_config,
      created_by
    )
    VALUES (
      p_survey_id,
      p_organization_id,
      v_title,
      coalesce(p_config->'survey'->>'description', ''),
      NULL,
      'draft',
      'anonymous',
      'unrestricted',
      p_config,
      p_user_id
    );
  END IF;

  RETURN p_survey_id;
END;
$function$;

DROP FUNCTION survei.publish_survey(uuid);

CREATE FUNCTION survei.publish_survey_for_user(
  p_survey_id uuid,
  p_user_id uuid,
  p_slug text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_organization_id uuid;
  v_status text;
  v_existing_slug text;
  v_draft_config jsonb;
  v_snapshot jsonb;
  v_publication jsonb;
  v_version_number integer;
  v_version_id uuid;
  v_published_at timestamptz := now();
BEGIN
  IF p_user_id IS NULL OR p_survey_id IS NULL THEN
    RAISE EXCEPTION 'Survey and publisher IDs are required.'
      USING ERRCODE = '22023';
  END IF;

  IF p_slug IS NULL
     OR char_length(p_slug) NOT BETWEEN 3 AND 60
     OR p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' THEN
    RAISE EXCEPTION 'Slug must be 3 to 60 lowercase letters, numbers, or single hyphens.'
      USING ERRCODE = '22023';
  END IF;

  INSERT INTO survei.profiles (id)
  VALUES (p_user_id)
  ON CONFLICT (id) DO NOTHING;

  SELECT survey.organization_id, survey.status, survey.slug, survey.draft_config
  INTO v_organization_id, v_status, v_existing_slug, v_draft_config
  FROM survei.surveys AS survey
  WHERE survey.id = p_survey_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Survey not found. Save the draft before publishing.'
      USING ERRCODE = 'P0002';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM survei.organization_memberships AS membership
    WHERE membership.organization_id = v_organization_id
      AND membership.user_id = p_user_id
      AND membership.role IN ('owner', 'admin')
  ) THEN
    RAISE EXCEPTION 'Only an organization owner or admin may publish a survey.'
      USING ERRCODE = '42501';
  END IF;

  IF v_status IN ('closed', 'archived') THEN
    RAISE EXCEPTION 'Closed or archived surveys cannot be published.'
      USING ERRCODE = '55000';
  END IF;

  IF v_existing_slug IS NOT NULL AND v_existing_slug <> p_slug THEN
    RAISE EXCEPTION 'The public slug cannot be changed after first publication.'
      USING ERRCODE = '55000';
  END IF;

  IF jsonb_typeof(v_draft_config) IS DISTINCT FROM 'object'
     OR v_draft_config->>'schemaVersion' IS DISTINCT FROM '2'
     OR v_draft_config->>'surveyId' IS DISTINCT FROM p_survey_id::text
     OR jsonb_typeof(v_draft_config->'survey') IS DISTINCT FROM 'object'
     OR jsonb_typeof(v_draft_config->'questions') IS DISTINCT FROM 'array'
     OR jsonb_array_length(v_draft_config->'questions') = 0
     OR char_length(btrim(v_draft_config->'survey'->>'title')) = 0 THEN
    RAISE EXCEPTION 'Survey draft is incomplete and cannot be published.'
      USING ERRCODE = '22023';
  END IF;

  v_snapshot := jsonb_set(v_draft_config, '{slug}', to_jsonb(p_slug), true);
  v_version_number := (
    SELECT coalesce(max(version.version_number), 0) + 1
    FROM survei.survey_versions AS version
    WHERE version.survey_id = p_survey_id
  );
  v_version_id := gen_random_uuid();
  v_publication := coalesce(v_snapshot->'publication', '{}'::jsonb)
    || jsonb_build_object(
      'latestPublishedVersionId', v_version_id::text,
      'latestPublishedAt', v_published_at
    );
  v_snapshot := jsonb_set(v_snapshot, '{publication}', v_publication, true);

  INSERT INTO survei.survey_versions (
    id,
    survey_id,
    version_number,
    snapshot,
    published_by,
    published_at
  )
  VALUES (
    v_version_id,
    p_survey_id,
    v_version_number,
    v_snapshot,
    p_user_id,
    v_published_at
  );

  UPDATE survei.surveys
  SET slug = p_slug,
      draft_config = v_snapshot,
      status = 'published',
      latest_published_version_id = v_version_id,
      updated_at = v_published_at
  WHERE id = p_survey_id;

  RETURN jsonb_build_object(
    'slug', p_slug,
    'versionNumber', v_version_number,
    'publishedAt', v_published_at
  );
END;
$function$;

CREATE FUNCTION survei.get_public_survey_by_slug(p_slug text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_result jsonb;
BEGIN
  SELECT jsonb_build_object(
    'slug', survey.slug,
    'versionNumber', version.version_number,
    'publishedAt', version.published_at,
    'config', jsonb_set(
      jsonb_set(
        version.snapshot,
        '{surveyId}',
        to_jsonb('public:' || survey.slug),
        true
      ),
      '{publication,latestPublishedVersionId}',
      to_jsonb('remote-version:' || version.version_number::text),
      true
    )
  )
  INTO v_result
  FROM survei.surveys AS survey
  JOIN survei.survey_versions AS version
    ON version.survey_id = survey.id
   AND version.id = survey.latest_published_version_id
  WHERE survey.slug = p_slug
    AND survey.status = 'published';

  RETURN v_result;
END;
$function$;

CREATE FUNCTION survei.get_public_survey_version(
  p_slug text,
  p_version_number integer
)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_result jsonb;
BEGIN
  SELECT jsonb_build_object(
    'slug', survey.slug,
    'versionNumber', version.version_number,
    'publishedAt', version.published_at,
    'config', jsonb_set(
      jsonb_set(
        version.snapshot,
        '{surveyId}',
        to_jsonb('public:' || survey.slug),
        true
      ),
      '{publication,latestPublishedVersionId}',
      to_jsonb('remote-version:' || version.version_number::text),
      true
    )
  )
  INTO v_result
  FROM survei.surveys AS survey
  JOIN survei.survey_versions AS version
    ON version.survey_id = survey.id
  WHERE survey.slug = p_slug
    AND survey.status = 'published'
    AND version.version_number = p_version_number;

  RETURN v_result;
END;
$function$;

CREATE FUNCTION survei.record_public_response(
  p_slug text,
  p_version_number integer,
  p_answers jsonb,
  p_access_token_hash bytea,
  p_client_fingerprint bytea
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_survey_id uuid;
  v_version_id uuid;
  v_status text;
  v_identity_mode text;
  v_duplicate_policy text;
  v_access_token_id uuid;
  v_window_start timestamptz := date_trunc('minute', now());
  v_request_count integer;
  v_response_id uuid;
BEGIN
  IF p_slug IS NULL OR p_version_number IS NULL OR p_version_number < 1 THEN
    RAISE EXCEPTION 'Survey slug and published version are required.'
      USING ERRCODE = '22023';
  END IF;

  IF jsonb_typeof(p_answers) IS DISTINCT FROM 'object'
     OR octet_length(p_answers::text) > 65536 THEN
    RAISE EXCEPTION 'Answers must be a JSON object no larger than 64 KB.'
      USING ERRCODE = '22023';
  END IF;

  IF p_client_fingerprint IS NULL OR octet_length(p_client_fingerprint) <> 32 THEN
    RAISE EXCEPTION 'A valid request fingerprint is required.'
      USING ERRCODE = '22023';
  END IF;

  SELECT survey.id, survey.status, survey.identity_mode, survey.duplicate_policy
  INTO v_survey_id, v_status, v_identity_mode, v_duplicate_policy
  FROM survei.surveys AS survey
  WHERE survey.slug = p_slug
  FOR SHARE;

  IF NOT FOUND OR v_status <> 'published' THEN
    RAISE EXCEPTION 'Published survey not found or closed.'
      USING ERRCODE = 'P0002';
  END IF;

  IF v_identity_mode = 'required' THEN
    RAISE EXCEPTION 'This survey requires verified respondent identity, which is not enabled.'
      USING ERRCODE = '55000';
  END IF;

  IF v_duplicate_policy = 'one_per_verified_identity' THEN
    RAISE EXCEPTION 'Verified-identity duplicate control is not configured for anonymous responses.'
      USING ERRCODE = '55000';
  END IF;

  SELECT version.id
  INTO v_version_id
  FROM survei.survey_versions AS version
  WHERE version.survey_id = v_survey_id
    AND version.version_number = p_version_number;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Published survey version not found.'
      USING ERRCODE = 'P0002';
  END IF;

  IF v_duplicate_policy = 'one_per_token' AND
     (p_access_token_hash IS NULL OR octet_length(p_access_token_hash) <> 32) THEN
    RAISE EXCEPTION 'A valid survey access token is required.'
      USING ERRCODE = '22023';
  END IF;

  IF p_access_token_hash IS NOT NULL THEN
    SELECT token.id
    INTO v_access_token_id
    FROM survei.survey_access_tokens AS token
    WHERE token.survey_id = v_survey_id
      AND token.token_hash = p_access_token_hash
      AND token.revoked_at IS NULL
      AND (token.expires_at IS NULL OR token.expires_at > now());

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Survey access token is invalid or expired.'
        USING ERRCODE = '42501';
    END IF;
  END IF;

  INSERT INTO survei.response_rate_limits (
    window_start,
    survey_slug,
    client_fingerprint,
    request_count
  )
  VALUES (v_window_start, p_slug, p_client_fingerprint, 1)
  ON CONFLICT (window_start, survey_slug, client_fingerprint)
  DO UPDATE SET request_count = survei.response_rate_limits.request_count + 1
  RETURNING request_count INTO v_request_count;

  IF v_request_count > 20 THEN
    RAISE EXCEPTION 'Too many submissions. Try again later.'
      USING ERRCODE = '57014';
  END IF;

  DELETE FROM survei.response_rate_limits
  WHERE window_start < now() - interval '1 day';

  INSERT INTO survei.responses (
    survey_id,
    survey_version_id,
    access_token_id,
    answers
  )
  VALUES (
    v_survey_id,
    v_version_id,
    v_access_token_id,
    p_answers
  )
  RETURNING id INTO v_response_id;

  RETURN v_response_id;
EXCEPTION
  WHEN unique_violation THEN
    RAISE EXCEPTION 'This survey access token has already been used.'
      USING ERRCODE = '23505';
END;
$function$;

CREATE FUNCTION survei.list_responses_for_user(
  p_survey_id uuid,
  p_user_id uuid
)
RETURNS TABLE (
  response_id uuid,
  version_number integer,
  answers jsonb,
  submitted_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT response.id,
         version.version_number,
         response.answers,
         response.submitted_at
  FROM survei.responses AS response
  JOIN survei.survey_versions AS version
    ON version.id = response.survey_version_id
   AND version.survey_id = response.survey_id
  JOIN survei.surveys AS survey
    ON survey.id = response.survey_id
  WHERE survey.id = p_survey_id
    AND EXISTS (
      SELECT 1
      FROM survei.organization_memberships AS membership
      WHERE membership.organization_id = survey.organization_id
        AND membership.user_id = p_user_id
        AND membership.role IN ('owner', 'admin', 'analyst')
    )
  ORDER BY response.submitted_at DESC
  LIMIT 100;
$function$;

REVOKE ALL ON FUNCTION survei.save_survey_draft_for_user(uuid, uuid, uuid, jsonb)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION survei.publish_survey_for_user(uuid, uuid, text)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION survei.get_public_survey_by_slug(text)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION survei.get_public_survey_version(text, integer)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION survei.record_public_response(text, integer, jsonb, bytea, bytea)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION survei.list_responses_for_user(uuid, uuid)
  FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION survei.save_survey_draft_for_user(uuid, uuid, uuid, jsonb) TO service_role;
GRANT EXECUTE ON FUNCTION survei.publish_survey_for_user(uuid, uuid, text) TO service_role;
GRANT EXECUTE ON FUNCTION survei.get_public_survey_by_slug(text) TO service_role;
GRANT EXECUTE ON FUNCTION survei.get_public_survey_version(text, integer) TO service_role;
GRANT EXECUTE ON FUNCTION survei.record_public_response(text, integer, jsonb, bytea, bytea) TO service_role;
GRANT EXECUTE ON FUNCTION survei.list_responses_for_user(uuid, uuid) TO service_role;

COMMIT;
