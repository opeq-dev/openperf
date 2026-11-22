import type { FileRoutesByTo } from "@/routeTree.gen";

interface GetSwitchOrganizationPathParams {
  organizationSlug: string;
  pathname: string;
  routeId: string | undefined;
}

const LIST_ROUTES = new Map<string, keyof FileRoutesByTo>([
  ["/$organizationSlug/_app/errors/$id", "/$organizationSlug/errors"],
  ["/$organizationSlug/_app/releases/$id", "/$organizationSlug/releases"],
  ["/$organizationSlug/_app/traces/$traceId", "/$organizationSlug/traces"],
  [
    "/$organizationSlug/_app/performance/backend/transaction",
    "/$organizationSlug/performance/backend/transactions",
  ],
  [
    "/$organizationSlug/_app/performance/backend/query",
    "/$organizationSlug/performance/backend/queries",
  ],
  [
    "/$organizationSlug/_app/performance/backend/domain",
    "/$organizationSlug/performance/backend/outbound",
  ],
  [
    "/$organizationSlug/_app/performance/frontend/transaction",
    "/$organizationSlug/performance/frontend/pageloads",
  ],
  [
    "/$organizationSlug/settings/organization/alerts/$ruleId",
    "/$organizationSlug/settings/organization/alerts",
  ],
  [
    "/$organizationSlug/settings/organization/projects/$projectId",
    "/$organizationSlug/settings/organization/projects",
  ],
  [
    "/$organizationSlug/settings/organization/api/webhooks/$webhookId",
    "/$organizationSlug/settings/organization/api",
  ],
]);

export const getSwitchOrganizationPath = (params: GetSwitchOrganizationPathParams) =>
  ((params.routeId ? LIST_ROUTES.get(params.routeId) : undefined) ?? params.pathname).replace(
    /^\/[^/]+/u,
    `/${params.organizationSlug}`,
  );
