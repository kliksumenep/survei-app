CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT profiles_full_name_length CHECK (char_length(full_name) <= 160)
);

CREATE TABLE public.organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE,
  description text NOT NULL DEFAULT '',
  created_by uuid NOT NULL REFERENCES public.profiles (id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT organizations_name_not_empty CHECK (char_length(btrim(name)) BETWEEN 1 AND 160),
  CONSTRAINT organizations_slug_format CHECK (
    slug IS NULL OR (
      char_length(slug) BETWEEN 1 AND 100
      AND slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
    )
  )
);

CREATE TABLE public.organization_memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations (id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
  role text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT organization_memberships_role CHECK (
    role IN ('owner', 'admin', 'editor', 'analyst', 'viewer')
  ),
  CONSTRAINT organization_memberships_user_unique UNIQUE (organization_id, user_id)
);

CREATE TABLE public.surveys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations (id) ON DELETE RESTRICT,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  category text NOT NULL,
  status text NOT NULL DEFAULT 'draft',
  identity_mode text NOT NULL DEFAULT 'anonymous',
  duplicate_policy text NOT NULL DEFAULT 'unrestricted',
  draft_config jsonb NOT NULL DEFAULT '{}'::jsonb,
  latest_published_version_id uuid,
  created_by uuid NOT NULL REFERENCES public.profiles (id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT surveys_title_not_empty CHECK (char_length(btrim(title)) BETWEEN 1 AND 240),
  CONSTRAINT surveys_category CHECK (category IN ('academic', 'business', 'organization')),
  CONSTRAINT surveys_status CHECK (status IN ('draft', 'published', 'closed', 'archived')),
  CONSTRAINT surveys_identity_mode CHECK (identity_mode IN ('anonymous', 'optional', 'required')),
  CONSTRAINT surveys_duplicate_policy CHECK (
    duplicate_policy IN ('unrestricted', 'one_per_token', 'one_per_verified_identity')
  ),
  CONSTRAINT surveys_draft_config_object CHECK (jsonb_typeof(draft_config) = 'object')
);

CREATE TABLE public.survey_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  survey_id uuid NOT NULL REFERENCES public.surveys (id) ON DELETE RESTRICT,
  version_number integer NOT NULL,
  snapshot jsonb NOT NULL,
  published_by uuid NOT NULL REFERENCES public.profiles (id) ON DELETE RESTRICT,
  published_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT survey_versions_number_positive CHECK (version_number > 0),
  CONSTRAINT survey_versions_snapshot_object CHECK (jsonb_typeof(snapshot) = 'object'),
  CONSTRAINT survey_versions_survey_number_unique UNIQUE (survey_id, version_number),
  CONSTRAINT survey_versions_survey_id_unique UNIQUE (survey_id, id)
);

ALTER TABLE public.surveys
  ADD CONSTRAINT surveys_latest_published_version_fk
  FOREIGN KEY (id, latest_published_version_id)
  REFERENCES public.survey_versions (survey_id, id)
  ON DELETE RESTRICT;

CREATE TABLE public.survey_access_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  survey_id uuid NOT NULL REFERENCES public.surveys (id) ON DELETE RESTRICT,
  token_hash bytea NOT NULL UNIQUE,
  created_by uuid NOT NULL REFERENCES public.profiles (id) ON DELETE RESTRICT,
  expires_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT survey_access_tokens_hash_length CHECK (octet_length(token_hash) = 32),
  CONSTRAINT survey_access_tokens_survey_id_unique UNIQUE (survey_id, id)
);

CREATE TABLE public.responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  survey_id uuid NOT NULL,
  survey_version_id uuid NOT NULL,
  access_token_id uuid,
  verified_identity_hash bytea,
  answers jsonb NOT NULL,
  submitted_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT responses_answers_object CHECK (jsonb_typeof(answers) = 'object'),
  CONSTRAINT responses_identity_hash_length CHECK (
    verified_identity_hash IS NULL OR octet_length(verified_identity_hash) = 32
  ),
  CONSTRAINT responses_survey_version_fk
    FOREIGN KEY (survey_id, survey_version_id)
    REFERENCES public.survey_versions (survey_id, id)
    ON DELETE RESTRICT,
  CONSTRAINT responses_access_token_fk
    FOREIGN KEY (survey_id, access_token_id)
    REFERENCES public.survey_access_tokens (survey_id, id)
    ON DELETE RESTRICT
);

CREATE TABLE public.response_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  response_id uuid NOT NULL REFERENCES public.responses (id) ON DELETE CASCADE,
  storage_bucket text NOT NULL,
  storage_path text NOT NULL,
  original_file_name text NOT NULL,
  mime_type text,
  size_bytes bigint,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT response_files_bucket_not_empty CHECK (char_length(btrim(storage_bucket)) > 0),
  CONSTRAINT response_files_path_not_empty CHECK (char_length(btrim(storage_path)) > 0),
  CONSTRAINT response_files_name_not_empty CHECK (char_length(btrim(original_file_name)) > 0),
  CONSTRAINT response_files_size_nonnegative CHECK (size_bytes IS NULL OR size_bytes >= 0),
  CONSTRAINT response_files_storage_path_unique UNIQUE (storage_bucket, storage_path)
);

CREATE INDEX organizations_created_by_idx
  ON public.organizations (created_by);

CREATE INDEX organization_memberships_user_id_idx
  ON public.organization_memberships (user_id);

CREATE INDEX surveys_organization_status_updated_idx
  ON public.surveys (organization_id, status, updated_at DESC);
CREATE INDEX surveys_organization_category_updated_idx
  ON public.surveys (organization_id, category, updated_at DESC);
CREATE INDEX surveys_created_by_idx
  ON public.surveys (created_by);
CREATE INDEX surveys_latest_version_lookup_idx
  ON public.surveys (id, latest_published_version_id);

CREATE INDEX survey_versions_published_by_idx
  ON public.survey_versions (published_by);

CREATE INDEX survey_access_tokens_survey_created_idx
  ON public.survey_access_tokens (survey_id, created_at DESC);
CREATE INDEX survey_access_tokens_created_by_idx
  ON public.survey_access_tokens (created_by);

CREATE INDEX responses_version_submitted_idx
  ON public.responses (survey_id, survey_version_id, submitted_at DESC);
CREATE INDEX responses_access_token_idx
  ON public.responses (survey_id, access_token_id);
CREATE INDEX responses_submitted_at_idx
  ON public.responses (submitted_at DESC);

CREATE INDEX response_files_response_id_idx
  ON public.response_files (response_id);
