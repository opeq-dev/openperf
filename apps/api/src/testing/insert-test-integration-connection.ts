import { hashApiToken } from "@openperf/server/access";
import {
  type Database,
  integrationConnection,
  type IntegrationProvider,
} from "@openperf/server/postgres";

interface InsertTestIntegrationConnectionParams {
  database: Database;
  expiresAt?: Date;
  organizationId: string;
  provider: IntegrationProvider;
  userId: string;
}

export const insertTestIntegrationConnection = async ({
  database,
  expiresAt = new Date(Date.now() + 60_000),
  ...params
}: InsertTestIntegrationConnectionParams) => {
  const token = crypto.randomUUID();

  await database
    .insert(integrationConnection)
    .values({ ...params, tokenHash: hashApiToken(token), expiresAt });

  return token;
};
