import type { Answers, Preset, Secrets, SignIn } from "../../types";
import { quoteEnvValue } from "./quote-env-value";
import { toOrigins } from "./to-origins";

interface BuildEnvFileParams {
  answers: Answers;
  preset: Preset;
  secrets: Secrets;
}

const buildSignInLines = (signIn: SignIn) => {
  switch (signIn.method) {
    case "github": {
      return [
        `AUTH_GITHUB_CLIENT_ID=${quoteEnvValue(signIn.clientId)}`,
        `AUTH_GITHUB_CLIENT_SECRET=${quoteEnvValue(signIn.clientSecret)}`,
      ];
    }
    case "google": {
      return [
        `AUTH_GOOGLE_CLIENT_ID=${quoteEnvValue(signIn.clientId)}`,
        `AUTH_GOOGLE_CLIENT_SECRET=${quoteEnvValue(signIn.clientSecret)}`,
      ];
    }
    case "resend": {
      return [
        `RESEND_API_KEY=${quoteEnvValue(signIn.apiKey)}`,
        `EMAIL_FROM=${quoteEnvValue(signIn.from)}`,
      ];
    }
    default: {
      return signIn satisfies never;
    }
  }
};

export const buildEnvFile = (params: BuildEnvFileParams) => {
  const origins = toOrigins(params.answers.domain);

  return [
    `OPENPERF_PRESET=${params.preset}`,
    "",
    `APP_DASHBOARD_ORIGIN=${origins.dashboard}`,
    `API_ORIGIN=${origins.api}`,
    `INGEST_ORIGIN=${origins.ingest}`,
    `MCP_ORIGIN=${origins.mcp}`,
    `BETTER_AUTH_COOKIE_DOMAIN=.${params.answers.domain}`,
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
