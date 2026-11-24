import { afterAll, describe, expect, it, vi } from "bun:test";

import { HttpException } from "@nestjs/common";
import { IntegrationError, type recordIntegrationResult } from "@openperf/server/integrations";
import { createDatabase } from "@openperf/server/postgres";

import { runIntegrationCall } from "./run-integration-call";

const { client, database } = createDatabase({ url: "postgresql://test:test@127.0.0.1:1/test" });

afterAll(() => client.close());

describe("runIntegrationCall", () => {
  it("should record an integration failure and rethrow it as an http error", async () => {
    const error = new IntegrationError("permanent", "token revoked");
    const recordResult = vi.fn<typeof recordIntegrationResult>(() => Promise.resolve());
    const result = runIntegrationCall({
      database,
      integrationId: "integration-1",
      recordResult,
      run: () => Promise.reject(error),
    });

    await expect(result).rejects.toBeInstanceOf(HttpException);
    await expect(result).rejects.toMatchObject({
      status: 400,
      response: { code: "INTEGRATION_CREDENTIALS_REJECTED" },
    });
    expect(recordResult).toHaveBeenCalledWith({
      database,
      integrationId: "integration-1",
      error,
    });
  });

  it("should rethrow an unrelated failure without recording it", async () => {
    const error = new Error("database down");
    const recordResult = vi.fn<typeof recordIntegrationResult>(() => Promise.resolve());

    await expect(
      runIntegrationCall({
        database,
        integrationId: "integration-1",
        recordResult,
        run: () => Promise.reject(error),
      }),
    ).rejects.toBe(error);
    expect(recordResult).not.toHaveBeenCalled();
  });

  it.each([
    {
      recordSuccess: true,
      expected: [{ database, integrationId: "integration-1", error: null }],
    },
    { recordSuccess: false, expected: [] },
  ])(
    "should clear the recorded error after success only when recordSuccess is $recordSuccess",
    async ({ recordSuccess, expected }) => {
      const recordResult = vi.fn<typeof recordIntegrationResult>(() => Promise.resolve());

      expect(
        await runIntegrationCall({
          database,
          integrationId: "integration-1",
          recordResult,
          recordSuccess,
          run: () => Promise.resolve("teams"),
        }),
      ).toBe("teams");
      expect(recordResult.mock.calls.map(([call]) => call)).toEqual([...expected]);
    },
  );
});
