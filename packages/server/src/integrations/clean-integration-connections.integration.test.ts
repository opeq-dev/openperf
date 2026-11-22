import { inArray } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vite-plus/test";

import { integrationConnection } from "../platform/postgres";
import { createTestDatabase, insertTestProject, insertTestUser } from "../testing";
import { cleanIntegrationConnections } from "./clean-integration-connections";

const { client, database } = createTestDatabase();

afterAll(() => client.close());

const now = new Date("2020-03-01T00:00:00.000Z");

const insertConnection = async (expiresAt: Date) => {
  const projectId = await insertTestProject(database);
  const [connection] = await database
    .insert(integrationConnection)
    .values({
      tokenHash: crypto.randomUUID(),
      organizationId: projectId,
      userId: await insertTestUser(database),
      provider: "slack",
      expiresAt,
    })
    .returning({ id: integrationConnection.id });

  return connection?.id ?? "";
};

describe("cleanIntegrationConnections", () => {
  it("should delete expired integration connections only", async () => {
    const expired = await insertConnection(new Date(now.getTime() - 86_400_000));
    const open = await insertConnection(new Date(now.getTime() + 60_000));
    await cleanIntegrationConnections({ database, now });
    const left = await database
      .select({ id: integrationConnection.id })
      .from(integrationConnection)
      .where(inArray(integrationConnection.id, [expired, open]));
    expect(left).toEqual([{ id: open }]);
  });
});
