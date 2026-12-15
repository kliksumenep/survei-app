BEGIN;

DO $preflight$
BEGIN
  IF to_regnamespace('survei') IS NOT NULL THEN
    RAISE EXCEPTION 'Schema survei already exists; migration stopped without changing it.';
  END IF;

  IF to_regclass('public.profiles') IS NULL
     OR to_regclass('public.organizations') IS NULL
     OR to_regclass('public.organization_memberships') IS NULL
     OR to_regclass('public.surveys') IS NULL
     OR to_regclass('public.survey_versions') IS NULL
     OR to_regclass('public.survey_access_tokens') IS NULL
     OR to_regclass('public.responses') IS NULL
     OR to_regclass('public.response_files') IS NULL THEN
    RAISE EXCEPTION 'Migration 0004 requires the complete local V1 schema in public.';
  END IF;

  IF to_regclass('survei.profiles') IS NOT NULL
     OR to_regclass('survei.organizations') IS NOT NULL
     OR to_regclass('survei.organization_memberships') IS NOT NULL
     OR to_regclass('survei.surveys') IS NOT NULL
     OR to_regclass('survei.survey_versions') IS NOT NULL
     OR to_regclass('survei.survey_access_tokens') IS NOT NULL
     OR to_regclass('survei.responses') IS NOT NULL
     OR to_regclass('survei.response_files') IS NOT NULL THEN
    RAISE EXCEPTION 'Migration 0004 found an existing survei object and stopped without moving V1 objects.';
  END IF;
END;
$preflight$;

CREATE SCHEMA survei;
REVOKE ALL ON SCHEMA survei FROM PUBLIC, anon;
GRANT USAGE ON SCHEMA survei TO authenticated, service_role;

ALTER TABLE public.profiles SET SCHEMA survei;
ALTER TABLE public.organizations SET SCHEMA survei;
ALTER TABLE public.organization_memberships SET SCHEMA survei;
ALTER TABLE public.surveys SET SCHEMA survei;
ALTER TABLE public.survey_versions SET SCHEMA survei;
ALTER TABLE public.survey_access_tokens SET SCHEMA survei;
ALTER TABLE public.responses SET SCHEMA survei;
ALTER TABLE public.response_files SET SCHEMA survei;

ALTER FUNCTION public.has_organization_role(uuid, text[]) SET SCHEMA survei;
ALTER FUNCTION public.is_organization_member(uuid) SET SCHEMA survei;
ALTER FUNCTION public.create_organization(text, text, text) SET SCHEMA survei;
ALTER FUNCTION public.publish_survey(uuid) SET SCHEMA survei;
ALTER FUNCTION public.prevent_survey_version_mutation() SET SCHEMA survei;

CREATE OR REPLACE FUNCTION survei.has_organization_role(
  p_organization_id uuid,
  p_roles text[]
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT
    p_organization_id IS NOT NULL
    AND p_roles IS NOT NULL
    AND auth.uid() IS NOT NULL
    AND EXISTS (
      SELECT 1
      FROM survei.organization_memberships AS membership
      WHERE membership.organization_id = p_organization_id
        AND membership.user_id = auth.uid()
        AND membership.role = ANY (p_roles)
    );
$function$;

CREATE OR REPLACE FUNCTION survei.is_organization_member(p_organization_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT survei.has_organization_role(
    p_organization_id,
    ARRAY['owner', 'admin', 'editor', 'analyst', 'viewer']::text[]
  );
$function$;

CREATE OR REPLACE FUNCTION survei.create_organization(
  p_name text,
  p_slug text DEFAULT NULL,
  p_description text DEFAULT ''
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
  v_organization_id uuid;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication is required to create an organization.'
      USING ERRCODE = '42501';
  END IF;

  IF p_name IS NULL OR char_length(btrim(p_name)) NOT BETWEEN 1 AND 160 THEN
    RAISE EXCEPTION 'Organization name must contain 1 to 160 characters.'
      USING ERRCODE = '22023';
  END IF;

  IF p_slug IS NOT NULL
     AND (
       char_length(p_slug) NOT BETWEEN 1 AND 100
       OR p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$'
     ) THEN
    RAISE EXCEPTION 'Organization slug must be lowercase letters, numbers, and single hyphens.'
      USING ERRCODE = '22023';
  END IF;

  INSERT INTO survei.profiles (id)
  VALUES (v_user_id)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO survei.organizations (name, slug, description, created_by)
  VALUES (btrim(p_name), p_slug, coalesce(p_description, ''), v_user_id)
  RETURNING id INTO v_organization_id;

  INSERT INTO survei.organization_memberships (
    organization_id,
    user_id,
    role
  )
  VALUES (v_organization_id, v_user_id, 'owner');

  RETURN v_organization_id;
END;
$function$;

CREATE OR REPLACE FUNCTION survei.publish_survey(p_survey_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
  v_organization_id uuid;
  v_status text;
  v_draft_config jsonb;
  v_next_version integer;
  v_version_id uuid;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication is required to publish a survey.'
      USING ERRCODE = '42501';
  END IF;

  SELECT survey.organization_id, survey.status, survey.draft_config
  INTO v_organization_id, v_status, v_draft_config
  FROM survei.surveys AS survey
  WHERE survey.id = p_survey_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Survey not found.' USING ERRCODE = 'P0002';
  END IF;

  IF NOT survei.has_organization_role(
    v_organization_id,
    ARRAY['owner', 'admin']::text[]
  ) THEN
    RAISE EXCEPTION 'Only an organization owner or admin may publish a survey.'
      USING ERRCODE = '42501';
  END IF;

  IF v_status IN ('closed', 'archived') THEN
    RAISE EXCEPTION 'Closed or archived surveys cannot be published.'
      USING ERRCODE = '55000';
  END IF;

  IF v_status NOT IN ('draft', 'published') THEN
    RAISE EXCEPTION 'Survey status does not allow publication.'
      USING ERRCODE = '55000';
  END IF;

  IF jsonb_typeof(v_draft_config) IS DISTINCT FROM 'object' THEN
    RAISE EXCEPTION 'Survey draft configuration must be a JSON object.'
      USING ERRCODE = '22023';
  END IF;

  SELECT coalesce(max(version.version_number), 0) + 1
  INTO v_next_version
  FROM survei.survey_versions AS version
  WHERE version.survey_id = p_survey_id;

  INSERT INTO survei.survey_versions (
    survey_id,
    version_number,
    snapshot,
    published_by
  )
  VALUES (p_survey_id, v_next_version, v_draft_config, v_user_id)
  RETURNING id INTO v_version_id;

  UPDATE survei.surveys
  SET status = 'published',
      latest_published_version_id = v_version_id,
      updated_at = now()
  WHERE id = p_survey_id;

  RETURN v_version_id;
END;
$function$;

REVOKE ALL ON FUNCTION survei.has_organization_role(uuid, text[]) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION survei.is_organization_member(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION survei.has_organization_role(uuid, text[]) TO authenticated;
GRANT EXECUTE ON FUNCTION survei.is_organization_member(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION survei.create_organization(text, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION survei.publish_survey(uuid) TO authenticated;

COMMIT;
