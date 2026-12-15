CREATE FUNCTION public.create_organization(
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

  INSERT INTO public.profiles (id)
  VALUES (v_user_id)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.organizations (name, slug, description, created_by)
  VALUES (btrim(p_name), p_slug, coalesce(p_description, ''), v_user_id)
  RETURNING id INTO v_organization_id;

  INSERT INTO public.organization_memberships (
    organization_id,
    user_id,
    role
  )
  VALUES (v_organization_id, v_user_id, 'owner');

  RETURN v_organization_id;
END;
$function$;

CREATE FUNCTION public.publish_survey(p_survey_id uuid)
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
  FROM public.surveys AS survey
  WHERE survey.id = p_survey_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Survey not found.'
      USING ERRCODE = 'P0002';
  END IF;

  IF NOT public.has_organization_role(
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
  FROM public.survey_versions AS version
  WHERE version.survey_id = p_survey_id;

  INSERT INTO public.survey_versions (
    survey_id,
    version_number,
    snapshot,
    published_by
  )
  VALUES (
    p_survey_id,
    v_next_version,
    v_draft_config,
    v_user_id
  )
  RETURNING id INTO v_version_id;

  UPDATE public.surveys
  SET status = 'published',
      latest_published_version_id = v_version_id,
      updated_at = now()
  WHERE id = p_survey_id;

  RETURN v_version_id;
END;
$function$;

CREATE FUNCTION public.prevent_survey_version_mutation()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $function$
BEGIN
  RAISE EXCEPTION 'Published survey versions are immutable.'
    USING ERRCODE = '55000';
  RETURN NULL;
END;
$function$;

CREATE TRIGGER survey_versions_block_update_delete
  BEFORE UPDATE OR DELETE ON public.survey_versions
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_survey_version_mutation();

CREATE TRIGGER survey_versions_block_truncate
  BEFORE TRUNCATE ON public.survey_versions
  FOR EACH STATEMENT
  EXECUTE FUNCTION public.prevent_survey_version_mutation();

REVOKE ALL ON FUNCTION public.create_organization(text, text, text)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.publish_survey(uuid)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.prevent_survey_version_mutation()
  FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.create_organization(text, text, text)
  TO authenticated;
GRANT EXECUTE ON FUNCTION public.publish_survey(uuid)
  TO authenticated;
