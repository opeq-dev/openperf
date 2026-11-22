import { createCache } from "@openperf/server/cache";
import { ReadCache } from "@openperf/server/clickhouse";
import { createIntegrations } from "@openperf/server/integrations";
import { createTestDatabase, insertTestProject } from "@openperf/server/testing";
import { afterAll, describe, expect, it, vi } from "vite-plus/test";

import { AuditService } from "../../common/audit";
import { ClickhouseConnection } from "../../common/stores";
import { createTestEnvironment, seedTestTelemetry, TEST_API_DATABASE_URL } from "../../testing";
import { IntegrationCodeService } from "../integrations";
import { ReleaseProjectService } from "../releases";
import { CodeMappingService } from "./code-mapping.service";
import { SuspectCommitService } from "./suspect-commit.service";
import { VersionRefService } from "./version-ref.service";

const environment = createTestEnvironment();
const { client, database } = createTestDatabase(TEST_API_DATABASE_URL);
const clickhouse = new ClickhouseConnection(environment);

afterAll(async () => {
  await Promise.all([client.close(), clickhouse.close()]);
});

const mapping = {
  mapping: {
    id: "m1",
    projectId: "p1",
    repositoryId: "r1",
    stackRoot: "/app/",
    sourceRoot: "",
    createdAt: new Date(0),
    updatedAt: new Date(0),
  },
  repository: {
    id: "r1",
    integrationId: "i1",
    provider: "github" as const,
    name: "acme/storefront",
    url: "https://github.com/acme/storefront",
    defaultBranch: "main",
  },
};

const baseGroup = {
  id: "g1",
  projectId: "p1",
  fingerprint: "f1",
  type: "TypeError",
  message: "cart is undefined",
  culprit: null,
  level: "error" as const,
  platform: "server" as const,
  status: "unresolved" as const,
  statusChangedAt: "2026-01-10T00:00:00.000Z",
  firstSeenAt: "2026-01-10T00:00:00.000Z",
  handled: false,
};

const buildBlame = (committedAt: string) => [
  {
    startingLine: 1,
    endingLine: 100,
    commit: {
      sha: committedAt,
      committedAt,
      message: "change",
      url: "https://github.com/acme/storefront/commit",
      authorAvatarUrl: null,
      authorEmail: null,
      authorLogin: null,
      authorName: null,
    },
  },
];

const createService = (mappings: (typeof mapping)[]) => {
  const cache = createCache({ namespace: crypto.randomUUID() });
  const codeMappings = new CodeMappingService(database, new AuditService(clickhouse));
  const refs = new VersionRefService(clickhouse, cache);
  const code = new IntegrationCodeService(database, createIntegrations({ env: environment }));
  vi.spyOn(codeMappings, "findForProject").mockResolvedValue(mappings);
  vi.spyOn(refs, "resolve").mockResolvedValue(null);
  vi.spyOn(code, "buildFileUrl").mockReturnValue(null);

  return {
    blame: vi.spyOn(code, "run"),
    service: new SuspectCommitService(
      { cache: new ReadCache({ cache, clickhouse }), clickhouse },
      new ReleaseProjectService(database),
      codeMappings,
      refs,
      code,
      cache,
    ),
  };
};

const createGroup = () => ({ ...baseGroup, fingerprint: crypto.randomUUID() });

const seedGroup = async (stack: null | string) => {
  const projectId = await insertTestProject(database);
  const seeded = await seedTestTelemetry({ clickhouse, database, projectId, error: { stack } });

  return { ...baseGroup, projectId, fingerprint: seeded.fingerprint };
};

describe("SuspectCommitService", () => {
  it("should pick the newest commit made before the error was first seen", async () => {
    const group = await seedGroup(
      [
        "TypeError: cart is undefined",
        "    at load (/app/node_modules/lib/index.js:3:1)",
        "    at render (/other/unmapped.ts:7:1)",
        "    at checkout (/app/src/old.ts:9:1)",
        "    at submit (/app/src/new.ts:5:1)",
        "    at pay (/app/src/future.ts:2:1)",
      ].join("\n"),
    );
    const { blame, service } = createService([mapping]);
    blame
      .mockResolvedValueOnce(buildBlame("2026-01-01T00:00:00.000Z"))
      .mockResolvedValueOnce(buildBlame("2026-01-05T00:00:00.000Z"))
      .mockResolvedValueOnce(buildBlame("2026-02-01T00:00:00.000Z"));
    expect(await service.find({ group, organizationId: "o1" })).toMatchObject({
      commit: { sha: "2026-01-05T00:00:00.000Z" },
      path: "src/new.ts",
      line: 5,
    });
    expect(blame).toHaveBeenCalledTimes(3);
  });

  it("should find no suspect without code mappings", async () => {
    const read = vi.spyOn(clickhouse, "read");
    const { service } = createService([]);
    expect(await service.find({ group: createGroup(), organizationId: "o1" })).toBeNull();
    expect(read).not.toHaveBeenCalled();
    read.mockRestore();
  });

  it("should find no suspect without a sample", async () => {
    const { blame, service } = createService([mapping]);
    expect(await service.find({ group: createGroup(), organizationId: "o1" })).toBeNull();
    expect(blame).not.toHaveBeenCalled();
  });

  it("should find no suspect when the sample has no stack", async () => {
    const group = await seedGroup(null);
    const { blame, service } = createService([mapping]);
    expect(await service.find({ group, organizationId: "o1" })).toBeNull();
    expect(blame).not.toHaveBeenCalled();
  });
});
