import { eq } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it } from "vite-plus/test";

import { apiToken, syncCursor } from "../platform/postgres";
import { createTestClickhouse, createTestDatabase, insertTestProject } from "../testing";
import { API_TOKEN_EXPIRY_CURSOR, AUDIT_EVENTS_TABLE } from "./constants";
import { recordExpiredApiTokens } from "./record-expired-api-tokens";

const clickhouse = createTestClickhouse();
const { client, database } = createTestDatabase();

afterAll(async () => {
  await clickhouse.close();
  await client.close();
});

beforeEach(async () => {
  await database.delete(syncCursor).where(eq(syncCursor.name, API_TOKEN_EXPIRY_CURSOR));
});

const insertToken = async (expiresInMs: number) => {
  const [token] = await database
    .insert(apiToken)
    .values({
      organizationId: await insertTestProject(database),
      name: "ci",
      tokenHash: crypto.randomUUID(),
      start: "opt_",
      expiresAt: new Date(Date.now() + expiresInMs),
    })
    .returning({ id: apiToken.id });

  return token?.id ?? "";
};

const countEvents = async (tokenId: string) => {
  const [row] = await clickhouse.read<{ total: string }>(
    `SELECT count() AS total FROM ${AUDIT_EVENTS_TABLE}
     WHERE action = 'api_token.expired' AND target_id = {tokenId:String}`,
    { tokenId },
  );

  return Number(row?.total ?? 0);
};

describe("recordExpiredApiTokens", () => {
  it("should record a token that expired since the last run once across runs", async () => {
    const tokenId = await insertToken(-1000);

    await recordExpiredApiTokens({ clickhouse, database });
    await recordExpiredApiTokens({ clickhouse, database });

    expect(await countEvents(tokenId)).toBe(1);
  });

  it("should look back only a day on the first run", async () => {
    const recent = await insertToken(-23 * 3_600_000);
    const old = await insertToken(-25 * 3_600_000);

    await recordExpiredApiTokens({ clickhouse, database });

    expect([await countEvents(recent), await countEvents(old)]).toEqual([1, 0]);
  });

  it("should not record a token that has not expired yet", async () => {
    const tokenId = await insertToken(3_600_000);

    await recordExpiredApiTokens({ clickhouse, database });

    expect(await countEvents(tokenId)).toBe(0);
  });

  it("should keep the cursor when writing the audit events fails", async () => {
    const syncedAt = new Date(Date.now() - 3_600_000);
    await database.insert(syncCursor).values({ name: API_TOKEN_EXPIRY_CURSOR, syncedAt });
    const tokenId = await insertToken(-1000);

    await expect(
      recordExpiredApiTokens({
        clickhouse: { insert: () => Promise.reject(new Error("clickhouse down")) },
        database,
      }),
    ).rejects.toThrow("clickhouse down");

    expect(
      await database.select().from(syncCursor).where(eq(syncCursor.name, API_TOKEN_EXPIRY_CURSOR)),
    ).toMatchObject([{ syncedAt }]);
    await recordExpiredApiTokens({ clickhouse, database });
    expect(await countEvents(tokenId)).toBe(1);
  });
});
