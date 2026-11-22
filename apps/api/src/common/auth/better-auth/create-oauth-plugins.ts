import { cimd } from "@better-auth/cimd";
import { fetchClientMetadataResource } from "@better-auth/cimd/node";
import { oauthProvider } from "@better-auth/oauth-provider";
import { findMemberRole, toAuthorizationServerUrl } from "@openperf/server/access";
import type { Database } from "@openperf/server/postgres";
import {
  MCP_ORGANIZATION_CLAIM,
  MCP_READ_SCOPE,
  MCP_WRITE_SCOPE,
  toMcpResourceUrl,
} from "@openperf/shared";
import { jwt } from "better-auth/plugins";

import type { Environment } from "../../../config";

interface CreateOAuthPluginsParams {
  database: Database;
  environment: Environment;
}

export const createOAuthPlugins = ({ database, environment }: CreateOAuthPluginsParams) => {
  const mcpResource = toMcpResourceUrl(environment.MCP_ORIGIN);
  const findMemberOrganizationId = async (session: {
    activeOrganizationId?: unknown;
    userId: string;
  }) => {
    const organizationId =
      typeof session.activeOrganizationId === "string" ? session.activeOrganizationId : null;
    const role = organizationId
      ? await findMemberRole({ database, organizationId, userId: session.userId })
      : null;

    return role ? organizationId : null;
  };

  return [
    jwt({
      disableSettingJwtHeader: true,
      jwt: { issuer: toAuthorizationServerUrl(environment.API_ORIGIN) },
    }),
    oauthProvider({
      loginPage: `${environment.APP_DASHBOARD_ORIGIN}/oauth/sign-in`,
      consentPage: `${environment.APP_DASHBOARD_ORIGIN}/oauth/consent`,
      scopes: ["openid", "profile", "email", "offline_access", MCP_READ_SCOPE, MCP_WRITE_SCOPE],
      resources: [{ identifier: mcpResource, name: "OpenPerf MCP" }],
      clientRegistrationDefaultResources: [mcpResource],
      allowDynamicClientRegistration: true,
      allowUnauthenticatedClientRegistration: true,
      allowPublicClientPrelogin: true,
      clientRegistrationDefaultApplicationType: "infer",
      postLogin: {
        page: `${environment.APP_DASHBOARD_ORIGIN}/oauth/organization`,
        shouldRedirect: async ({ session, isContinuation }) =>
          !isContinuation || !(await findMemberOrganizationId(session)),
        consentReferenceId: async ({ session }) =>
          (await findMemberOrganizationId(session)) ?? undefined,
      },
      customAccessTokenClaims: ({ referenceId }) =>
        referenceId ? { [MCP_ORGANIZATION_CLAIM]: referenceId } : {},
      rateLimit: {
        register: { window: 60, max: 100 },
        token: { window: 60, max: 600 },
        authorize: { window: 60, max: 300 },
      },
    }),
    cimd({ fetchClientMetadataResource, metadataProfile: "mcp-2026-07-28" }),
  ] as const;
};
