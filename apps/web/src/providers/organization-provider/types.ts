import type { Organization, ProjectSummary } from "@/libs/api";

export interface OrganizationValue {
  organization: Organization;
  organizations: Organization[];
  projects: ProjectSummary[];
}
