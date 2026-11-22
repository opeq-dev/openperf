import { API_TOKEN_PREFIX, hashApiToken } from "@openperf/server/access";
import { apiToken, type Database } from "@openperf/server/postgres";

interface InsertTestApiTokenParams {
  database: Database;
  expiresAt?: Date;
  organizationId: string;
  scope: "read" | "write";
}

export const insertTestApiToken = async ({
  database,
  expiresAt,
  organizationId,
  scope,
}: InsertTestApiTokenParams) => {
  const token = `${API_TOKEN_PREFIX}${crypto.randomUUID()}`;
  const [row] = await database
    .insert(apiToken)
    .values({
      organizationId,
      name: `ci-${scope}`,
      scope,
      tokenHash: hashApiToken(token),
      start: token.slice(0, 8),
      expiresAt,
    })
    .returning({ id: apiToken.id });

  return { id: row?.id ?? "", token };
};
