import { afterAll, describe, expect, it } from "bun:test";

import { SQL } from "bun";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/bun-sql";

import { apiToken } from "../platform/postgres";
import { createTestDatabase, insertTestProject, TEST_DATABASE_URL } from "../testing";
import { findApiToken } from "./find-api-token";
import { hashApiToken } from "./hash-api-token";

const { client, database } = createTestDatabase();
const readOnlyClient = new SQL({
  url: TEST_DATABASE_URL,
  max: 1,
  connection: { default_transaction_read_only: "on" },
});

afterAll(async () => {
  await Promise.all([client.close(), readOnlyClient.close()]);
});

interface InsertTokenParams {
  expiresAt?: Date;
  lastUsedAt?: Date;
}

const insertToken = async ({ expiresAt, lastUsedAt }: InsertTokenParams = {}) => {
  const token = `opt_${crypto.randomUUID()}`;
  const organizationId = await insertTestProject(database);
  const [row] = await database
    .insert(apiToken)
    .values({
      organizationId,
      name: "ci",
      scope: "read",
      tokenHash: hashApiToken(token),
      start: "opt_",
      expiresAt,
      lastUsedAt,
    })
    .returning();

  if (!row) {
    throw new Error("Expected an API token");
  }

  return { token, row };
};

const readLastUsedAt = async (id: string) => {
  const [row] = await database
    .select({ lastUsedAt: apiToken.lastUsedAt })
    .from(apiToken)
    .where(eq(apiToken.id, id));

  return row?.lastUsedAt ?? null;
};

const waitForLastUsedAt = async (id: string) => {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const lastUsedAt = await readLastUsedAt(id);

    if (lastUsedAt) {
      return lastUsedAt;
    }

    await Bun.sleep(10);
  }

  return null;
};

describe("findApiToken", () => {
  it("should return the principal of a token that has not expired", async () => {
    const { token, row } = await insertToken({ expiresAt: new Date(Date.now() + 60_000) });

    expect(await findApiToken({ database, token })).toEqual({
      id: row.id,
      name: "ci",
      organizationId: row.organizationId,
      scope: "read",
    });
  });

  it.each([
    { name: "an unknown token", expiresAt: undefined, known: false },
    { name: "an expired token", expiresAt: new Date(Date.now() - 1000), known: true },
  ])("should return null for $name", async ({ expiresAt, known }) => {
    const { token } = await insertToken(expiresAt ? { expiresAt } : {});

    expect(await findApiToken({ database, token: known ? token : `${token}x` })).toBeNull();
  });

  it("should record the first use of a token", async () => {
    const { token, row } = await insertToken();

    await findApiToken({ database, token });

    expect(await waitForLastUsedAt(row.id)).toBeInstanceOf(Date);
  });

  it("should not record a use again within the touch interval", async () => {
    const lastUsedAt = new Date(Date.now() - 1000);
    const { token, row } = await insertToken({ lastUsedAt });

    await findApiToken({ database, token });
    await Bun.sleep(50);

    expect(await readLastUsedAt(row.id)).toEqual(lastUsedAt);
  });

  it("should return the token when recording its use fails", async () => {
    const { token, row } = await insertToken();

    expect(
      await findApiToken({ database: drizzle({ client: readOnlyClient }), token }),
    ).toMatchObject({ id: row.id });
    await Bun.sleep(50);
    expect(await readLastUsedAt(row.id)).toBeNull();
  });
});
