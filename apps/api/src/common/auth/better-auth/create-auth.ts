import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { passkey } from "@better-auth/passkey";
import type { ClickhouseConnection } from "@openperf/server/clickhouse";
import { authSchema, type Database } from "@openperf/server/postgres";
import { toMcpResourceUrl } from "@openperf/shared";
import { betterAuth } from "better-auth";
import { createAuthMiddleware } from "better-auth/api";
import { lastLoginMethod, openAPI } from "better-auth/plugins";

import type { Environment } from "../../../config";
import type { JobQueueService } from "../../jobs";
import { CLIENT_IP_HEADER } from "../constants";
import { createAuthAudit } from "./audit";
import { authLogger } from "./auth-logger";
import { createAuthMethodsPlugin } from "./create-auth-methods-plugin";
import { createEmailChangeNotifier } from "./create-email-change-notifier";
import { createEmailOtpPlugin } from "./create-email-otp-plugin";
import { createOAuthPlugins } from "./create-oauth-plugins";
import { createOrganizationPlugin } from "./create-organization-plugin";
import { rejectUserInput } from "./reject-user-input";

interface CreateAuthParams {
  clickhouse: Pick<ClickhouseConnection, "command" | "insert">;
  database: Database;
  environment: Environment;
  jobs: Pick<JobQueueService, "send">;
}

export const createAuth = ({ clickhouse, database, environment, jobs }: CreateAuthParams) => {
  const audit = createAuthAudit({ clickhouse, database });

  return betterAuth({
    baseURL: environment.API_ORIGIN,
    basePath: "/api/auth",
    secret: environment.BETTER_AUTH_SECRET,
    logger: authLogger,
    trustedOrigins: [environment.APP_DASHBOARD_ORIGIN],
    database: drizzleAdapter(database, {
      provider: "pg",
      schema: authSchema,
      transaction: true,
    }),
    user: {
      additionalFields: {
        alertEmailEnabled: { type: "boolean", defaultValue: true, required: false, input: true },
      },
    },
    socialProviders: {
      ...(environment.AUTH_GITHUB_CLIENT_ID && environment.AUTH_GITHUB_CLIENT_SECRET
        ? {
            github: {
              clientId: environment.AUTH_GITHUB_CLIENT_ID,
              clientSecret: environment.AUTH_GITHUB_CLIENT_SECRET,
            },
          }
        : {}),
      ...(environment.AUTH_GOOGLE_CLIENT_ID && environment.AUTH_GOOGLE_CLIENT_SECRET
        ? {
            google: {
              clientId: environment.AUTH_GOOGLE_CLIENT_ID,
              clientSecret: environment.AUTH_GOOGLE_CLIENT_SECRET,
            },
          }
        : {}),
    },
    account: {
      accountLinking: { enabled: true },
    },
    session: {
      freshAge: 0,
    },
    plugins: [
      createOrganizationPlugin({ clickhouse, environment, jobs }),
      createEmailOtpPlugin({ appOrigin: environment.APP_DASHBOARD_ORIGIN, jobs }),
      passkey({
        rpID: new URL(environment.APP_DASHBOARD_ORIGIN).hostname,
        rpName: "OpenPerf",
        origin: environment.APP_DASHBOARD_ORIGIN,
      }),
      lastLoginMethod(),
      createAuthMethodsPlugin(),
      ...createOAuthPlugins({ database, environment }),
      openAPI({ disableDefaultReference: true }),
    ],
    hooks: {
      before: createAuthMiddleware(async (context) => {
        await audit.before(context);

        return context.path === "/oauth2/authorize" && !context.query?.["resource"]
          ? {
              context: {
                query: { ...context.query, resource: toMcpResourceUrl(environment.MCP_ORIGIN) },
              },
            }
          : undefined;
      }),
      after: createAuthMiddleware(audit.after),
    },
    databaseHooks: {
      user: {
        update: {
          before: rejectUserInput,
          after: createEmailChangeNotifier({ appOrigin: environment.APP_DASHBOARD_ORIGIN, jobs }),
        },
      },
    },
    rateLimit: {
      enabled: true,
      window: 1,
      max: 1000,
      customRules: {
        "/organization/create": { window: 60, max: 5 },
        "/organization/invite-member": { window: 60, max: 20 },
      },
    },
    advanced: {
      ipAddress: { ipAddressHeaders: [CLIENT_IP_HEADER] },
      useSecureCookies: environment.NODE_ENV === "production",
      crossSubDomainCookies: environment.BETTER_AUTH_COOKIE_DOMAIN
        ? { enabled: true, domain: environment.BETTER_AUTH_COOKIE_DOMAIN }
        : undefined,
    },
  });
};

export type Auth = ReturnType<typeof createAuth>;
