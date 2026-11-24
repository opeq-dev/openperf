import type { ProjectSummary } from "@/libs/api";
import type { OrganizationValue } from "@/providers/organization-provider";

const buildProject = ({ id, name }: Pick<ProjectSummary, "id" | "name">): ProjectSummary => ({
  id,
  organizationId: "o1",
  name,
  slug: id,
  type: "js",
  framework: null,
  color: "blue",
  dsn: `https://key@ingest.test/${id}`,
  allowedOrigins: [],
  filteredQueryParams: null,
  inboundFilters: [],
  demo: null,
  createdAt: "2026-11-01T00:00:00.000Z",
  updatedAt: "2026-11-01T00:00:00.000Z",
});

export const testOrganization: OrganizationValue = {
  organization: { id: "o1", name: "Acme", slug: "acme", createdAt: "2026-11-01T00:00:00.000Z" },
  organizations: [],
  projects: [
    { id: "p1", name: "Web" },
    { id: "p2", name: "Api" },
  ].map((project) => buildProject(project)),
};
