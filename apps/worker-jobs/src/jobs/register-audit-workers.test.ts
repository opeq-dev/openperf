import { beforeEach, describe, expect, it, mock } from "bun:test";

import * as audit from "@openperf/server/audit";
import { auditQueues } from "@openperf/server/audit";
import { createFakeBoss, createTestClickhouse } from "@openperf/server/testing";

const deleteOrganizationAuditEvents = mock<typeof audit.deleteOrganizationAuditEvents>();
const recordExpiredApiTokens = mock<typeof audit.recordExpiredApiTokens>();

await mock.module("@openperf/server/audit", () => ({
  ...audit,
  deleteOrganizationAuditEvents,
  recordExpiredApiTokens,
}));

const { registerAuditWorkers } = await import("./register-audit-workers");

const clickhouse = createTestClickhouse();

describe("registerAuditWorkers", () => {
  beforeEach(() => {
    deleteOrganizationAuditEvents.mockReset();
    recordExpiredApiTokens.mockReset();
  });

  it("should record expired API tokens when a maintenance job runs", async () => {
    const { boss, database, runJob } = createFakeBoss();
    await registerAuditWorkers({ boss, clickhouse, database });

    await runJob(auditQueues.maintenance);

    expect(recordExpiredApiTokens).toHaveBeenCalledWith({ clickhouse, database });
  });

  it("should delete the organization audit events when a purge job runs", async () => {
    const { boss, database, runJob } = createFakeBoss();
    await registerAuditWorkers({ boss, clickhouse, database });

    await runJob(auditQueues.organizationPurge, { organizationId: "organization-1" });

    expect(deleteOrganizationAuditEvents).toHaveBeenCalledWith({
      clickhouse,
      organizationId: "organization-1",
    });
  });
});
