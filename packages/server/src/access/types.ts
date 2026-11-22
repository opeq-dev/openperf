import type { ApiTokenScope } from "../platform/postgres";

export interface ApiTokenPrincipal {
  id: string;
  name: string;
  organizationId: string;
  scope: ApiTokenScope;
}

export interface OrganizationSettings {
  mcpEnabled: boolean;
}
