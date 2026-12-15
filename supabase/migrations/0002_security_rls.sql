CREATE FUNCTION public.has_organization_role(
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
      FROM public.organization_memberships AS membership
      WHERE membership.organization_id = p_organization_id
        AND membership.user_id = auth.uid()
        AND membership.role = ANY (p_roles)
    );
$function$;

CREATE FUNCTION public.is_organization_member(p_organization_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT public.has_organization_role(
    p_organization_id,
    ARRAY['owner', 'admin', 'editor', 'analyst', 'viewer']::text[]
  );
$function$;

REVOKE ALL ON FUNCTION public.has_organization_role(uuid, text[]) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.is_organization_member(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.has_organization_role(uuid, text[]) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_organization_member(uuid) TO authenticated;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.surveys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.survey_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.response_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.survey_access_tokens ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE
  public.profiles,
  public.organizations,
  public.organization_memberships,
  public.surveys,
  public.survey_versions,
  public.responses,
  public.response_files,
  public.survey_access_tokens
FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE public.profiles TO authenticated;
GRANT INSERT (id, full_name, avatar_url) ON TABLE public.profiles TO authenticated;
GRANT UPDATE (full_name, avatar_url, updated_at) ON TABLE public.profiles TO authenticated;

GRANT SELECT ON TABLE public.organizations TO authenticated;
GRANT UPDATE (name, slug, description, updated_at) ON TABLE public.organizations TO authenticated;

GRANT SELECT, DELETE ON TABLE public.organization_memberships TO authenticated;
GRANT INSERT (organization_id, user_id, role)
  ON TABLE public.organization_memberships TO authenticated;

GRANT SELECT, DELETE ON TABLE public.surveys TO authenticated;
GRANT INSERT (
  organization_id,
  title,
  description,
  category,
  identity_mode,
  duplicate_policy,
  draft_config,
  created_by
) ON TABLE public.surveys TO authenticated;
GRANT UPDATE (
  title,
  description,
  category,
  identity_mode,
  duplicate_policy,
  draft_config,
  updated_at
) ON TABLE public.surveys TO authenticated;

GRANT SELECT ON TABLE public.survey_versions TO authenticated;
GRANT SELECT ON TABLE public.responses TO authenticated;
GRANT SELECT ON TABLE public.response_files TO authenticated;

GRANT SELECT ON TABLE public.survey_access_tokens TO authenticated;
GRANT INSERT (survey_id, token_hash, created_by, expires_at)
  ON TABLE public.survey_access_tokens TO authenticated;
GRANT UPDATE (expires_at, revoked_at)
  ON TABLE public.survey_access_tokens TO authenticated;

CREATE POLICY profiles_select_self
  ON public.profiles FOR SELECT TO authenticated
  USING (id = auth.uid());
CREATE POLICY profiles_insert_self
  ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (id = auth.uid());
CREATE POLICY profiles_update_self
  ON public.profiles FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY organizations_select_member
  ON public.organizations FOR SELECT TO authenticated
  USING (public.is_organization_member(id));
CREATE POLICY organizations_update_owner_admin
  ON public.organizations FOR UPDATE TO authenticated
  USING (
    public.has_organization_role(id, ARRAY['owner', 'admin']::text[])
  )
  WITH CHECK (
    public.has_organization_role(id, ARRAY['owner', 'admin']::text[])
  );

CREATE POLICY memberships_select_member
  ON public.organization_memberships FOR SELECT TO authenticated
  USING (public.is_organization_member(organization_id));
CREATE POLICY memberships_insert_owner_admin
  ON public.organization_memberships FOR INSERT TO authenticated
  WITH CHECK (
    role <> 'owner'
    AND public.has_organization_role(
      organization_id,
      ARRAY['owner', 'admin']::text[]
    )
  );
CREATE POLICY memberships_delete_non_owner
  ON public.organization_memberships FOR DELETE TO authenticated
  USING (
    role <> 'owner'
    AND public.has_organization_role(
      organization_id,
      ARRAY['owner', 'admin']::text[]
    )
  );

CREATE POLICY surveys_select_member
  ON public.surveys FOR SELECT TO authenticated
  USING (public.is_organization_member(organization_id));
CREATE POLICY surveys_insert_editor_or_higher
  ON public.surveys FOR INSERT TO authenticated
  WITH CHECK (
    status = 'draft'
    AND latest_published_version_id IS NULL
    AND created_by = auth.uid()
    AND public.has_organization_role(
      organization_id,
      ARRAY['owner', 'admin', 'editor']::text[]
    )
  );
CREATE POLICY surveys_update_draft_editor_or_higher
  ON public.surveys FOR UPDATE TO authenticated
  USING (
    status IN ('draft', 'published')
    AND public.has_organization_role(
      organization_id,
      ARRAY['owner', 'admin', 'editor']::text[]
    )
  )
  WITH CHECK (
    status IN ('draft', 'published')
    AND public.has_organization_role(
      organization_id,
      ARRAY['owner', 'admin', 'editor']::text[]
    )
  );
CREATE POLICY surveys_delete_draft_owner_admin
  ON public.surveys FOR DELETE TO authenticated
  USING (
    status = 'draft'
    AND public.has_organization_role(
      organization_id,
      ARRAY['owner', 'admin']::text[]
    )
  );

CREATE POLICY survey_versions_select_member
  ON public.survey_versions FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.surveys AS survey
      WHERE survey.id = survey_versions.survey_id
        AND public.is_organization_member(survey.organization_id)
    )
  );

CREATE POLICY responses_select_owner_admin_analyst
  ON public.responses FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.surveys AS survey
      WHERE survey.id = responses.survey_id
        AND public.has_organization_role(
          survey.organization_id,
          ARRAY['owner', 'admin', 'analyst']::text[]
        )
    )
  );

CREATE POLICY response_files_select_owner_admin_analyst
  ON public.response_files FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.responses AS response
      JOIN public.surveys AS survey ON survey.id = response.survey_id
      WHERE response.id = response_files.response_id
        AND public.has_organization_role(
          survey.organization_id,
          ARRAY['owner', 'admin', 'analyst']::text[]
        )
    )
  );

CREATE POLICY survey_access_tokens_select_owner_admin_editor
  ON public.survey_access_tokens FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.surveys AS survey
      WHERE survey.id = survey_access_tokens.survey_id
        AND public.has_organization_role(
          survey.organization_id,
          ARRAY['owner', 'admin', 'editor']::text[]
        )
    )
  );
CREATE POLICY survey_access_tokens_insert_owner_admin
  ON public.survey_access_tokens FOR INSERT TO authenticated
  WITH CHECK (
    created_by = auth.uid()
    AND EXISTS (
      SELECT 1
      FROM public.surveys AS survey
      WHERE survey.id = survey_access_tokens.survey_id
        AND public.has_organization_role(
          survey.organization_id,
          ARRAY['owner', 'admin']::text[]
        )
    )
  );
CREATE POLICY survey_access_tokens_update_owner_admin
  ON public.survey_access_tokens FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.surveys AS survey
      WHERE survey.id = survey_access_tokens.survey_id
        AND public.has_organization_role(
          survey.organization_id,
          ARRAY['owner', 'admin']::text[]
        )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.surveys AS survey
      WHERE survey.id = survey_access_tokens.survey_id
        AND public.has_organization_role(
          survey.organization_id,
          ARRAY['owner', 'admin']::text[]
        )
    )
  );
