BEGIN;

DO $preflight$
DECLARE
  v_table_oid oid := to_regclass('survei.master_template_versions');
  v_anon_role regrole := to_regrole('anon');
  v_authenticated_role regrole := to_regrole('authenticated');
BEGIN
  IF v_table_oid IS NULL THEN
    RAISE EXCEPTION 'Required table survei.master_template_versions does not exist.';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_class AS relation
    WHERE relation.oid = v_table_oid
      AND relation.relrowsecurity
  ) THEN
    RAISE EXCEPTION 'Row-level security is not enabled on survei.master_template_versions.';
  END IF;

  IF v_anon_role IS NULL OR v_authenticated_role IS NULL THEN
    RAISE EXCEPTION 'Expected Supabase roles anon and authenticated do not both exist.';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_policy AS p
    WHERE p.polrelid = v_table_oid
      AND p.polname = 'master_versions_public_read'
      AND p.polcmd = 'r'
      AND p.polpermissive
      AND array_length(p.polroles, 1) = 2
      AND v_anon_role::oid = ANY (p.polroles)
      AND v_authenticated_role::oid = ANY (p.polroles)
  ) THEN
    RAISE EXCEPTION 'Expected master_versions_public_read SELECT policy for anon and authenticated was not found unchanged.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM pg_catalog.pg_policy AS p
    WHERE p.polrelid = v_table_oid
      AND p.polcmd = 'r'
      AND p.polpermissive
      AND p.polname <> 'master_versions_public_read'
      AND (
        0::oid = ANY (p.polroles)
        OR v_anon_role::oid = ANY (p.polroles)
      )
  ) THEN
    RAISE EXCEPTION 'Another permissive SELECT policy applies to anon or PUBLIC; review access before replacing the public policy.';
  END IF;
END
$preflight$;

DROP POLICY master_versions_public_read
  ON survei.master_template_versions;

CREATE POLICY master_versions_public_read
  ON survei.master_template_versions
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM survei.master_templates AS t
      WHERE t.id = master_template_versions.template_id
        AND t.status = 'published'
        AND t.current_version_id = master_template_versions.id
    )
  );

COMMIT;

-- Manual rollback: run separately only if this migration must be reverted.
-- BEGIN;
-- DROP POLICY master_versions_public_read
--   ON survei.master_template_versions;
-- CREATE POLICY master_versions_public_read
--   ON survei.master_template_versions
--   FOR SELECT TO anon, authenticated
--   USING (
--     EXISTS (
--       SELECT 1
--       FROM survei.master_templates AS t
--       WHERE t.id = master_template_versions.template_id
--         AND t.status = 'published'
--         AND t.current_version_id = t.id
--     )
--   );
-- COMMIT;
