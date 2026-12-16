BEGIN;

DO $preflight$
DECLARE
  v_table text;
  v_function_oid oid;
BEGIN
  FOREACH v_table IN ARRAY ARRAY[
    'survei.survey_banners',
    'survei.master_templates',
    'survei.master_template_versions'
  ]
  LOOP
    IF to_regclass(v_table) IS NULL THEN
      RAISE EXCEPTION 'Required table % does not exist; migration stopped without changing data.', v_table;
    END IF;

    IF NOT EXISTS (
      SELECT 1
      FROM pg_catalog.pg_class AS relation
      WHERE relation.oid = to_regclass(v_table)
        AND relation.relrowsecurity
    ) THEN
      RAISE EXCEPTION 'Row-level security is not enabled on %; review existing access before applying this migration.', v_table;
    END IF;
  END LOOP;

  IF to_regprocedure('auth.uid()') IS NULL THEN
    RAISE EXCEPTION 'Required auth.uid() function does not exist; migration stopped without changing data.';
  END IF;

  IF to_regprocedure('survei.is_survey_banner_admin()') IS NULL THEN
    RAISE EXCEPTION 'Expected banner authorization helper is missing; migration stopped without changing data.';
  END IF;

  SELECT p.oid
    INTO v_function_oid
  FROM pg_catalog.pg_proc AS p
  WHERE p.oid = to_regprocedure('survei.is_survey_super_admin()');

  IF v_function_oid IS NOT NULL AND NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_proc AS p
    WHERE p.oid = v_function_oid
      AND p.prorettype = 'boolean'::regtype
  ) THEN
    RAISE EXCEPTION 'Existing survei.is_survey_super_admin() has an incompatible return type; review it before applying this migration.';
  END IF;
END;
$preflight$;

CREATE OR REPLACE FUNCTION survei.is_survey_super_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT coalesce(
    auth.uid() = '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid,
    false
  );
$function$;

REVOKE ALL ON FUNCTION survei.is_survey_super_admin()
  FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION survei.is_survey_super_admin() TO authenticated;

CREATE OR REPLACE FUNCTION survei.is_survey_banner_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT survei.is_survey_super_admin();
$function$;

REVOKE ALL ON FUNCTION survei.is_survey_banner_admin()
  FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION survei.is_survey_banner_admin() TO authenticated;

GRANT INSERT (
  id,
  name,
  category,
  description,
  image_path,
  image_url,
  source,
  owner_id,
  is_active
) ON TABLE survei.survey_banners TO authenticated;
GRANT UPDATE (name, category, description, is_active)
  ON TABLE survei.survey_banners TO authenticated;
REVOKE DELETE, TRUNCATE ON TABLE survei.survey_banners
  FROM PUBLIC, anon, authenticated, service_role;

DROP POLICY IF EXISTS survey_app_super_admin_survey_banners_insert_only
  ON survei.survey_banners;
CREATE POLICY survey_app_super_admin_survey_banners_insert_only
  ON survei.survey_banners
  AS RESTRICTIVE
  FOR INSERT TO authenticated
  WITH CHECK (
    (source = 'user_upload' AND owner_id = auth.uid())
    OR (source = 'builtin' AND survei.is_survey_super_admin())
  );

DROP POLICY IF EXISTS survey_app_super_admin_survey_banners_update_only
  ON survei.survey_banners;
CREATE POLICY survey_app_super_admin_survey_banners_update_only
  ON survei.survey_banners
  AS RESTRICTIVE
  FOR UPDATE TO authenticated
  USING (
    (source = 'user_upload' AND owner_id = auth.uid())
    OR (source = 'builtin' AND survei.is_survey_super_admin())
  )
  WITH CHECK (
    (source = 'user_upload' AND owner_id = auth.uid())
    OR (source = 'builtin' AND survei.is_survey_super_admin())
  );

DROP POLICY IF EXISTS survey_app_survey_banners_no_delete
  ON survei.survey_banners;
CREATE POLICY survey_app_survey_banners_no_delete
  ON survei.survey_banners
  AS RESTRICTIVE
  FOR DELETE TO authenticated
  USING (false);

DROP POLICY IF EXISTS survey_app_super_admin_master_templates_select
  ON survei.master_templates;
CREATE POLICY survey_app_super_admin_master_templates_select
  ON survei.master_templates
  FOR SELECT TO authenticated
  USING (survei.is_survey_super_admin());

DROP POLICY IF EXISTS survey_app_super_admin_master_templates_insert
  ON survei.master_templates;
CREATE POLICY survey_app_super_admin_master_templates_insert
  ON survei.master_templates
  FOR INSERT TO authenticated
  WITH CHECK (survei.is_survey_super_admin());
DROP POLICY IF EXISTS survey_app_super_admin_master_templates_insert_only
  ON survei.master_templates;
CREATE POLICY survey_app_super_admin_master_templates_insert_only
  ON survei.master_templates
  AS RESTRICTIVE
  FOR INSERT TO authenticated
  WITH CHECK (survei.is_survey_super_admin());

DROP POLICY IF EXISTS survey_app_super_admin_master_templates_update
  ON survei.master_templates;
CREATE POLICY survey_app_super_admin_master_templates_update
  ON survei.master_templates
  FOR UPDATE TO authenticated
  USING (survei.is_survey_super_admin())
  WITH CHECK (survei.is_survey_super_admin());
DROP POLICY IF EXISTS survey_app_super_admin_master_templates_update_only
  ON survei.master_templates;
CREATE POLICY survey_app_super_admin_master_templates_update_only
  ON survei.master_templates
  AS RESTRICTIVE
  FOR UPDATE TO authenticated
  USING (survei.is_survey_super_admin())
  WITH CHECK (survei.is_survey_super_admin());

DROP POLICY IF EXISTS survey_app_super_admin_master_templates_delete
  ON survei.master_templates;
DROP POLICY IF EXISTS survey_app_super_admin_master_templates_delete_only
  ON survei.master_templates;
DROP POLICY IF EXISTS survey_app_master_templates_no_delete
  ON survei.master_templates;
CREATE POLICY survey_app_master_templates_no_delete
  ON survei.master_templates
  AS RESTRICTIVE
  FOR DELETE TO authenticated
  USING (false);

DROP POLICY IF EXISTS survey_app_super_admin_master_versions_select
  ON survei.master_template_versions;
CREATE POLICY survey_app_super_admin_master_versions_select
  ON survei.master_template_versions
  FOR SELECT TO authenticated
  USING (survei.is_survey_super_admin());

DROP POLICY IF EXISTS survey_app_super_admin_master_versions_insert
  ON survei.master_template_versions;
CREATE POLICY survey_app_super_admin_master_versions_insert
  ON survei.master_template_versions
  FOR INSERT TO authenticated
  WITH CHECK (survei.is_survey_super_admin());
DROP POLICY IF EXISTS survey_app_super_admin_master_versions_insert_only
  ON survei.master_template_versions;
CREATE POLICY survey_app_super_admin_master_versions_insert_only
  ON survei.master_template_versions
  AS RESTRICTIVE
  FOR INSERT TO authenticated
  WITH CHECK (survei.is_survey_super_admin());

DROP POLICY IF EXISTS survey_app_super_admin_master_versions_update
  ON survei.master_template_versions;
CREATE POLICY survey_app_super_admin_master_versions_update
  ON survei.master_template_versions
  FOR UPDATE TO authenticated
  USING (survei.is_survey_super_admin())
  WITH CHECK (survei.is_survey_super_admin());
DROP POLICY IF EXISTS survey_app_super_admin_master_versions_update_only
  ON survei.master_template_versions;
CREATE POLICY survey_app_super_admin_master_versions_update_only
  ON survei.master_template_versions
  AS RESTRICTIVE
  FOR UPDATE TO authenticated
  USING (survei.is_survey_super_admin())
  WITH CHECK (survei.is_survey_super_admin());

DROP POLICY IF EXISTS survey_app_super_admin_master_versions_delete
  ON survei.master_template_versions;
DROP POLICY IF EXISTS survey_app_super_admin_master_versions_delete_only
  ON survei.master_template_versions;
DROP POLICY IF EXISTS survey_app_master_versions_no_delete
  ON survei.master_template_versions;
CREATE POLICY survey_app_master_versions_no_delete
  ON survei.master_template_versions
  AS RESTRICTIVE
  FOR DELETE TO authenticated
  USING (false);

REVOKE DELETE, TRUNCATE ON TABLE
  survei.master_templates,
  survei.master_template_versions
FROM PUBLIC, anon, authenticated, service_role;

NOTIFY pgrst, 'reload schema';

COMMIT;
