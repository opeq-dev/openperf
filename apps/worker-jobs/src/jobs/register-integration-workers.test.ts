import {
  type CodeRuntime,
  createIntegrations,
  findCodeIntegration,
  IntegrationError,
  integrationQueues,
  syncRepositories,
} from "@openperf/server/integrations";
import { recordLogs } from "@openperf/server/logging/testing";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

import { createFakeBoss } from "../testing";
import { registerIntegrationWorkers } from "./register-integration-workers";

vi.mock(import("@openperf/server/integrations"), async (importOriginal) => ({
  ...(await importOriginal()),
  findCodeIntegration: vi.fn<typeof findCodeIntegration>(),
  syncRepositories: vi.fn<typeof syncRepositories>(),
}));

const code: CodeRuntime = {
  blameFile: vi.fn<CodeRuntime["blameFile"]>(),
  buildFileUrl: vi.fn<CodeRuntime["buildFileUrl"]>(),
  compareCommits: vi.fn<CodeRuntime["compareCommits"]>(),
  listRepositories: vi.fn<CodeRuntime["listRepositories"]>(),
  provider: "github",
};

const found = {
  connectedAt: new Date(),
  connectedBy: null,
  createdAt: new Date(),
  credentials: "sealed",
  externalId: "acme",
  id: "integration-1",
  lastDeliveredAt: null,
  lastError: null,
  lastErrorAt: null,
  name: "acme",
  organizationId: "organization-1",
  provider: "github" as const,
  settings: {},
  status: "active" as const,
  updatedAt: new Date(),
  workspace: null,
};

const registerWithFakeBoss = async () => {
  const fake = createFakeBoss();
  await registerIntegrationWorkers({
    apiOrigin: "https://api.test",
    boss: fake.boss,
    database: fake.database,
    integrations: createIntegrations({ env: {} }),
  });
  return fake;
};

const runRepositorySync = async () => {
  const { runJob } = await registerWithFakeBoss();
  await runJob(integrationQueues.repositorySync, {
    integrationId: "integration-1",
    organizationId: "organization-1",
  });
};

describe("registerIntegrationWorkers", () => {
  beforeEach(() => {
    vi.mocked(findCodeIntegration).mockResolvedValue({ code, found });
    vi.mocked(syncRepositories).mockReset();
  });

  it("should enqueue webhook registration when it starts", async () => {
    const { send } = await registerWithFakeBoss();

    expect(send).toHaveBeenCalledWith(integrationQueues.webhookRegistration, {}, {});
  });

  it.each([{ kind: "permanent" as const }, { kind: "rejected" as const }])(
    "should log and drop the job when the sync fails with a $kind integration error",
    async ({ kind }) => {
      const readLogs = recordLogs();
      vi.mocked(syncRepositories).mockRejectedValue(new IntegrationError(kind, "revoked"));

      await runRepositorySync();

      expect(readLogs()).toContainEqual(
        expect.objectContaining({
          integrationId: "integration-1",
          msg: "Could not sync the integration repositories",
        }),
      );
    },
  );

  it.each([
    { reason: "a retryable integration error", error: new IntegrationError("retryable", "down") },
    { reason: "an unexpected error", error: new Error("boom") },
  ])("should fail the job when the sync fails with $reason", async ({ error }) => {
    vi.mocked(syncRepositories).mockRejectedValue(error);

    await expect(runRepositorySync()).rejects.toBe(error);
  });

  it.each([
    { when: "the integration is missing", target: null },
    { when: "the provider has no code capability", target: { code: null, found } },
  ])("should skip the sync when $when", async ({ target }) => {
    vi.mocked(findCodeIntegration).mockResolvedValue(target);

    await runRepositorySync();

    expect(syncRepositories).not.toHaveBeenCalled();
  });
});
