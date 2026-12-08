import type { Answers, Preset, Secrets, SignIn } from "../../types";
import { quoteEnvValue } from "./quote-env-value";
import { toOrigins } from "./to-origins";

interface BuildEnvFileParams {
  answers: Answers;
  preset: Preset;
  secrets: Secrets;
}

const buildSignInLines = (signIn: SignIn) => {
  if (signIn.method === "log") {
    return ["EMAIL_DELIVERY=log"];
  }

  return signIn.method === "resend"
    ? [`RESEND_API_KEY=${quoteEnvValue(signIn.apiKey)}`, `EMAIL_FROM=${quoteEnvValue(signIn.from)}`]
    : [
        `AUTH_${signIn.method.toUpperCase()}_CLIENT_ID=${quoteEnvValue(signIn.clientId)}`,
        `AUTH_${signIn.method.toUpperCase()}_CLIENT_SECRET=${quoteEnvValue(signIn.clientSecret)}`,
      ];
};

export const buildEnvFile = (params: BuildEnvFileParams) => {
  const origins = toOrigins(params.answers.site);

  return [
    `OPENPERF_PRESET=${params.preset}`,
    "",
    `APP_DASHBOARD_ORIGIN=${origins.dashboard}`,
    `API_ORIGIN=${origins.api}`,
    `INGEST_ORIGIN=${origins.ingest}`,
    `MCP_ORIGIN=${origins.mcp}`,
    ...(params.answers.site.kind === "domain"
      ? [`BETTER_AUTH_COOKIE_DOMAIN=.${params.answers.site.domain}`]
      : []),
    "TRUSTED_PROXIES=loopback,uniquelocal",
    "",
    `BETTER_AUTH_SECRET=${params.secrets.authSecret}`,
    `INTEGRATIONS_ENCRYPTION_KEY=${params.secrets.integrationsKey}`,
    "",
    `POSTGRES_PASSWORD=${params.secrets.postgresPassword}`,
    `CLICKHOUSE_PASSWORD=${params.secrets.clickhousePassword}`,
    "STORAGE_S3_ACCESS_KEY_ID=openperf",
    `STORAGE_S3_SECRET_ACCESS_KEY=${params.secrets.storageSecret}`,
    "",
    ...buildSignInLines(params.answers.signIn),
    "",
  ].join("\n");
};
