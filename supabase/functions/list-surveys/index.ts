import {
  assertOrganizationRole,
  assertUuid,
  handleJson,
  isRecord,
  readRows,
  requireUser
} from "../_shared/http.ts";

Deno.serve(request => handleJson(request, 1024, async (body, currentRequest) => {
  const user = await requireUser(currentRequest);
  const organizationId = assertUuid(body.organizationId, "organizationId");
  const memberships = await readRows(
    "organization_memberships",
    `organization_id=eq.${organizationId}&user_id=eq.${user.id}&select=role`
  );
  assertOrganizationRole(memberships, ["owner", "admin", "editor", "analyst", "viewer"]);

  const surveys = await readRows(
    "surveys",
    `organization_id=eq.${organizationId}&select=id,organization_id,title,status,slug,updated_at,latest_published_version_id&order=updated_at.desc`
  );
  return surveys.filter(isRecord).map(survey => ({
    id: survey.id,
    organizationId: survey.organization_id,
    title: survey.title,
    status: survey.status,
    slug: survey.slug,
    updatedAt: survey.updated_at,
    published: survey.latest_published_version_id !== null
  }));
}));
