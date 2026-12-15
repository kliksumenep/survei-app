import {
  assertUuid,
  handleJson,
  isRecord,
  readRows,
  requireUser
} from "../_shared/http.ts";

Deno.serve(request => handleJson(request, 1024, async (_body, currentRequest) => {
  const user = await requireUser(currentRequest);
  const memberships = await readRows(
    "organization_memberships",
    `user_id=eq.${user.id}&select=organization_id,role&order=created_at.asc`
  );
  const ids = memberships
    .filter(isRecord)
    .map(row => typeof row.organization_id === "string" ? row.organization_id : "")
    .filter(Boolean)
    .map(id => assertUuid(id, "organizationId"));
  if (!ids.length) return [];

  const organizations = await readRows(
    "organizations",
    `id=in.(${ids.join(",")})&select=id,name,slug&order=name.asc`
  );
  const roleById = new Map(
    memberships.filter(isRecord).map(row => [
      String(row.organization_id),
      typeof row.role === "string" ? row.role : ""
    ])
  );
  return organizations.filter(isRecord).map(organization => ({
    id: organization.id,
    name: organization.name,
    slug: organization.slug,
    role: roleById.get(String(organization.id)) || ""
  }));
}));
