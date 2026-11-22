import { HttpException } from "@nestjs/common";
import { IntegrationError } from "@openperf/server/integrations";
import { integration } from "@openperf/server/postgres";
import { createTestDatabase, insertTestProject } from "@openperf/server/testing";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vite-plus/test";

import { insertTestIntegration, TEST_API_DATABASE_URL } from "../../../testing";
import { runIntegrationCall } from "./run-integration-call";

const { client, database } = createTestDatabase(TEST_API_DATABASE_URL);

afterAll(() => client.close());

const createIntegration = async () =>
  insertTestIntegration({
    database,
    organizationId: await insertTestProject(database),
    provider: "linear",
  });

const readIntegration = async (id: string) => {
  const [row] = await database
    .select({ status: integration.status, lastError: integration.lastError })
    .from(integration)
    .where(eq(integration.id, id));

  return row;
};

describe("runIntegrationCall", () => {
  it("should record an integration failure and rethrow it as an http error", async () => {
    const integrationId = await createIntegration();
    const result = runIntegrationCall({
      database,
      integrationId,
      run: () => Promise.reject(new IntegrationError("permanent", "token revoked")),
    });
    await expect(result).rejects.toBeInstanceOf(HttpException);
    await expect(result).rejects.toMatchObject({
      status: 400,
      response: { code: "INTEGRATION_CREDENTIALS_REJECTED" },
    });
    expect(await readIntegration(integrationId)).toEqual({
      status: "error",
      lastError: "token revoked",
    });
  });

  it("should rethrow an unrelated failure without recording it", async () => {
    const integrationId = await createIntegration();
    const error = new Error("database down");
    await expect(
      runIntegrationCall({ database, integrationId, run: () => Promise.reject(error) }),
    ).rejects.toBe(error);
    expect(await readIntegration(integrationId)).toEqual({ status: "active", lastError: null });
  });

  it.each([
    { recordSuccess: true, expected: { status: "active", lastError: null } },
    { recordSuccess: false, expected: { status: "error", lastError: "token revoked" } },
  ])(
    "should clear the recorded error after success only when recordSuccess is $recordSuccess",
    async ({ recordSuccess, expected }) => {
      const integrationId = await createIntegration();
      await database
        .update(integration)
        .set({ status: "error", lastError: "token revoked" })
        .where(eq(integration.id, integrationId));
      expect(
        await runIntegrationCall({
          database,
          integrationId,
          recordSuccess,
          run: () => Promise.resolve("teams"),
        }),
      ).toBe("teams");
      expect(await readIntegration(integrationId)).toEqual(expected);
    },
  );
});
