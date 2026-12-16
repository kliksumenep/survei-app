# Backend Supabase online

Browser integration uses the existing vanilla JavaScript modules and Supabase Auth/PostgREST APIs directly. It does not require `@supabase/supabase-js` and does not call Supabase Edge Functions.

## Configuration and authentication

- `assets/js/config.js` contains the Supabase project URL and publishable key. The publishable key is public by design; never put a service-role key or other secret in frontend code.
- The application targets the `survei` schema. Confirm `survei` is listed under Supabase API settings → Exposed schemas. REST reads send `Accept-Profile: survei`; REST writes and RPC calls send `Content-Profile: survei`. RPC calls also send `Accept-Profile: survei`.
- Auth uses `/auth/v1/signup`, `/auth/v1/token`, `/auth/v1/logout`, `/auth/v1/recover`, and `/auth/v1/user`. Browser session data is stored separately at `survei-app:supabase-session:v1` and refreshed when it is close to expiry.
- Email confirmation and password recovery return to the application root. Recovery links are consumed by the application before routing, and the user can set a new password there.
- New users need an organization before they can save a survey. The application creates one with `survei.create_organization`.

## Database API contract

Authenticated REST reads are scoped to the current user or selected organization and use the `survei` schema. Drafts are inserted or updated in `survei.surveys`; the survey category must be `academic`, `business`, or `organization`.

The browser uses these RPCs and argument names:

| RPC | Access | Arguments | Purpose |
|---|---|---|---|
| `create_organization` | Authenticated | `p_name`, `p_slug`, `p_description` | Create an organization and its owner membership |
| `publish_survey` | Authenticated | `p_survey_id` | Save a published snapshot; returns its version UUID |
| `get_public_survey` | Public | `p_public_slug` | Return the latest public snapshot |
| `submit_public_response` | Public | `p_public_slug`, `p_survey_version_id`, `p_answers` | Store an answer against the published version |
| `is_survey_super_admin` | Authenticated | None | Verify the configured Super Admin UUID; defined by migration 0007 |

Migration 0007 creates the Super Admin RPC and requests a PostgREST schema-cache reload. It does not change the project's Exposed schemas setting; that setting must include `survei`.

`get_public_survey` returns `survey_id`, `version_id`, `title`, `description`, `category`, and `snapshot`. Publishing updates the survey status; the database trigger assigns `public_slug`, which the Builder reads back for the public link. Public answers are submitted using the returned `version_id`.

Projects use authenticated REST reads from `organization_memberships`, `organizations`, `surveys`, and `survey_versions`. Response history uses an authenticated REST read from `responses`. RLS remains authoritative for row access, but PostgreSQL grants are also required.

## Latest backend verification

Verified against the active Supabase project on 2026-12-16. The effective table privileges required by the online flows are present for `authenticated`:

| Table | Privileges verified |
|---|---|
| `survei.surveys` | `SELECT`, `INSERT`, `UPDATE` |
| `survei.responses` | `SELECT` |
| `survei.survey_versions` | `SELECT` |

RLS is enabled and policies exist for survey and response access. These policies still scope access by organization membership and role; table grants do not bypass RLS.

The existing published integration-test survey was read successfully through the public survey API, and a public response was submitted successfully. The test survey's stored response count increased from one to two. This wrote one response to the explicitly named integration-test survey; no production survey was used and no data was deleted.

Authenticated list-surveys, save-draft, count-responses, response-history, and a new publication were not retested in this verification because no real test-account session was available in the browser or local environment. The frontend returned `Login diperlukan untuk tindakan ini.` before issuing authenticated requests. This is an unavailable-authentication precondition, not evidence of a GRANT or database-permission failure. Do not describe those authenticated checks as passing or failing based on this run.

Earlier documentation that said `authenticated` lacked survey `INSERT`/`UPDATE` or response `SELECT` is stale and should not be used as the current backend status.

## Scope and limits

- Drafts continue to autosave locally. Online save and publication require login and an organization membership; publication is limited to owners/admins by the database RPC.
- Public survey rendering uses `shared/survei-renderer.js`. A response is only shown as successful after `submit_public_response` succeeds.
- Respondent file uploads remain disabled. No upload flow or public Storage bucket is used.
- Historical SQL migrations and local Edge Function sources remain in the workspace; the browser integration does not apply migrations or depend on those functions.

## Local checks

Run the API contract tests with a Node.js version that supports ES modules:

```bash
node --test assets/js/online-api.test.mjs
node --test shared/survei-renderer.test.js
```

These tests mock network calls and do not write to the Supabase database.
