BEGIN;

CREATE TABLE survei.survey_banners (
  id uuid PRIMARY KEY,
  name text NOT NULL,
  category text NOT NULL,
  description text NOT NULL DEFAULT '',
  image_path text NOT NULL UNIQUE,
  image_url text NOT NULL UNIQUE,
  source text NOT NULL,
  owner_id uuid REFERENCES auth.users(id) ON DELETE RESTRICT,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT survey_banners_name_length
    CHECK (char_length(btrim(name)) BETWEEN 1 AND 120),
  CONSTRAINT survey_banners_description_length
    CHECK (char_length(description) <= 2000),
  CONSTRAINT survey_banners_category_valid
    CHECK (category IN ('academic', 'business', 'organization', 'tourism', 'event', 'universal')),
  CONSTRAINT survey_banners_source_valid
    CHECK (source IN ('builtin', 'user_upload')),
  CONSTRAINT survey_banners_source_owner
    CHECK (
      (source = 'builtin' AND owner_id IS NULL)
      OR (source = 'user_upload' AND owner_id IS NOT NULL)
    ),
  CONSTRAINT survey_banners_path_matches_owner
    CHECK (
      (
        source = 'builtin'
        AND image_path ~ ('^builtin/' || id::text || '\.(png|jpg|jpeg|webp|gif)$')
      )
      OR (
        source = 'user_upload'
        AND image_path ~ ('^user/' || owner_id::text || '/' || id::text || '\.(png|jpg|jpeg|webp|gif)$')
      )
    ),
  CONSTRAINT survey_banners_public_https_url
    CHECK (image_url ~ '^https://[^[:space:]]+$')
);

CREATE INDEX survey_banners_active_catalog_idx
  ON survei.survey_banners (category, source, name)
  WHERE is_active;

CREATE INDEX survey_banners_owner_idx
  ON survei.survey_banners (owner_id, created_at DESC)
  WHERE source = 'user_upload';

CREATE FUNCTION survei.is_survey_banner_admin()
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_is_admin boolean := false;
BEGIN
  IF auth.uid() IS NULL OR to_regclass('survei.master_template_admins') IS NULL THEN
    RETURN false;
  END IF;

  EXECUTE
    'SELECT EXISTS (
       SELECT 1
       FROM survei.master_template_admins AS admin
       WHERE admin.user_id = $1
     )'
    INTO v_is_admin
    USING auth.uid();
  RETURN coalesce(v_is_admin, false);
END;
$function$;

CREATE FUNCTION survei.is_survey_banner_in_use(
  p_banner_id uuid,
  p_image_url text
)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_in_use boolean;
BEGIN
  IF p_banner_id IS NULL THEN
    RETURN false;
  END IF;

  SELECT EXISTS (
    SELECT 1
    FROM survei.surveys AS survey
    WHERE survey.draft_config->'assets'->>'bannerId' = p_banner_id::text
       OR (p_image_url IS NOT NULL AND survey.draft_config->'assets'->>'bannerImageUrl' = p_image_url)
    UNION ALL
    SELECT 1
    FROM survei.survey_versions AS version
    WHERE version.snapshot->'assets'->>'bannerId' = p_banner_id::text
       OR (p_image_url IS NOT NULL AND version.snapshot->'assets'->>'bannerImageUrl' = p_image_url)
  )
  INTO v_in_use;

  IF v_in_use THEN
    RETURN true;
  END IF;

  IF to_regclass('survei.master_template_versions') IS NOT NULL THEN
    EXECUTE
      'SELECT EXISTS (
         SELECT 1
         FROM survei.master_template_versions AS version
         WHERE version.config->''assets''->>''bannerId'' = $1::text
            OR ($2 IS NOT NULL AND version.config->''assets''->>''bannerImageUrl'' = $2)
       )'
      INTO v_in_use
      USING p_banner_id, p_image_url;
  END IF;

  RETURN coalesce(v_in_use, false);
END;
$function$;

CREATE FUNCTION survei.can_update_survey_banner_object(p_image_path text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT CASE
    WHEN auth.uid() IS NULL THEN false
    WHEN p_image_path ~ ('^user/' || auth.uid()::text || '/[0-9a-f-]{36}\.(png|jpg|jpeg|webp|gif)$')
      OR (
        p_image_path ~ '^builtin/[0-9a-f-]{36}\.(png|jpg|jpeg|webp|gif)$'
        AND survei.is_survey_banner_admin()
      )
    THEN NOT EXISTS (
      SELECT 1
      FROM survei.survey_banners AS banner
      WHERE banner.image_path = p_image_path
        AND (
          (banner.source = 'user_upload' AND banner.owner_id = auth.uid())
          OR (banner.source = 'builtin' AND survei.is_survey_banner_admin())
        )
        AND survei.is_survey_banner_in_use(banner.id, banner.image_url)
    )
    ELSE false
  END;
$function$;

CREATE FUNCTION survei.guard_survey_banner_reference_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  IF TG_OP = 'DELETE' AND survei.is_survey_banner_in_use(OLD.id, OLD.image_url) THEN
    RAISE EXCEPTION 'Banner sedang digunakan oleh draft atau versi survei dan tidak dapat dihapus.'
      USING ERRCODE = '23503';
  END IF;

  IF TG_OP = 'UPDATE'
     AND (OLD.image_path IS DISTINCT FROM NEW.image_path
       OR OLD.image_url IS DISTINCT FROM NEW.image_url
       OR OLD.id IS DISTINCT FROM NEW.id)
     AND survei.is_survey_banner_in_use(OLD.id, OLD.image_url) THEN
    RAISE EXCEPTION 'Aset banner yang digunakan survei tidak dapat diganti.'
      USING ERRCODE = '23503';
  END IF;

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$function$;

CREATE FUNCTION survei.set_survey_banners_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $function$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$function$;

REVOKE ALL ON FUNCTION survei.is_survey_banner_admin() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION survei.is_survey_banner_in_use(uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION survei.can_update_survey_banner_object(text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION survei.guard_survey_banner_reference_change() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION survei.set_survey_banners_updated_at() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION survei.is_survey_banner_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION survei.can_update_survey_banner_object(text) TO authenticated;

CREATE TRIGGER survey_banners_updated_at
  BEFORE UPDATE ON survei.survey_banners
  FOR EACH ROW
  EXECUTE FUNCTION survei.set_survey_banners_updated_at();

CREATE TRIGGER survey_banners_guard_reference_change
  BEFORE UPDATE OF id, image_path, image_url OR DELETE ON survei.survey_banners
  FOR EACH ROW
  EXECUTE FUNCTION survei.guard_survey_banner_reference_change();

ALTER TABLE survei.survey_banners ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE survei.survey_banners FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE survei.survey_banners TO authenticated;
GRANT INSERT (id, name, category, description, image_path, image_url, source, owner_id, is_active)
  ON TABLE survei.survey_banners TO authenticated;
GRANT UPDATE (name, category, description, is_active)
  ON TABLE survei.survey_banners TO authenticated;

CREATE POLICY survey_banners_select_owner_or_active_builtin
  ON survei.survey_banners
  FOR SELECT TO authenticated
  USING (
    survei.is_survey_banner_admin()
    OR (is_active AND source = 'builtin')
    OR (source = 'user_upload' AND owner_id = auth.uid())
  );

CREATE POLICY survey_banners_insert_owner_or_admin_builtin
  ON survei.survey_banners
  FOR INSERT TO authenticated
  WITH CHECK (
    (source = 'user_upload' AND owner_id = auth.uid())
    OR (source = 'builtin' AND survei.is_survey_banner_admin())
  );

CREATE POLICY survey_banners_update_owner_or_admin_builtin
  ON survei.survey_banners
  FOR UPDATE TO authenticated
  USING (
    (source = 'user_upload' AND owner_id = auth.uid())
    OR (source = 'builtin' AND survei.is_survey_banner_admin())
  )
  WITH CHECK (
    (source = 'user_upload' AND owner_id = auth.uid())
    OR (source = 'builtin' AND survei.is_survey_banner_admin())
  );

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'survey-banners',
  'survey-banners',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']::text[]
)
ON CONFLICT (id) DO NOTHING;

DO $bucket_check$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM storage.buckets AS bucket
    WHERE bucket.id = 'survey-banners'
      AND bucket.public
      AND bucket.file_size_limit = 5242880
      AND bucket.allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']::text[]
  ) THEN
    RAISE EXCEPTION 'Existing survey-banners bucket has unexpected settings; review it before applying this migration.';
  END IF;
END;
$bucket_check$;

CREATE POLICY survey_banners_storage_insert_owner
  ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'survey-banners'
    AND name ~ ('^user/' || auth.uid()::text || '/[0-9a-f-]{36}\.(png|jpg|jpeg|webp|gif)$')
  );

CREATE POLICY survey_banners_storage_update_owner
  ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'survey-banners'
    AND name ~ ('^user/' || auth.uid()::text || '/[0-9a-f-]{36}\.(png|jpg|jpeg|webp|gif)$')
    AND survei.can_update_survey_banner_object(name)
  )
  WITH CHECK (
    bucket_id = 'survey-banners'
    AND name ~ ('^user/' || auth.uid()::text || '/[0-9a-f-]{36}\.(png|jpg|jpeg|webp|gif)$')
    AND survei.can_update_survey_banner_object(name)
  );

CREATE POLICY survey_banners_storage_insert_builtin_admin
  ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'survey-banners'
    AND name ~ '^builtin/[0-9a-f-]{36}\.(png|jpg|jpeg|webp|gif)$'
    AND survei.is_survey_banner_admin()
  );

CREATE POLICY survey_banners_storage_update_builtin_admin
  ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'survey-banners'
    AND name ~ '^builtin/[0-9a-f-]{36}\.(png|jpg|jpeg|webp|gif)$'
    AND survei.is_survey_banner_admin()
    AND survei.can_update_survey_banner_object(name)
  )
  WITH CHECK (
    bucket_id = 'survey-banners'
    AND name ~ '^builtin/[0-9a-f-]{36}\.(png|jpg|jpeg|webp|gif)$'
    AND survei.is_survey_banner_admin()
    AND survei.can_update_survey_banner_object(name)
  );

COMMIT;
