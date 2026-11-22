import { afterAll, describe, expect, it } from "vite-plus/test";

import { createTestClickhouse, createTestDatabase, insertTestProject } from "../testing";
import { AuditError } from "./audit-error";
import { listAuditEvents } from "./list-audit-events";
import { insertTestAuditEvent } from "./testing";

const clickhouse = createTestClickhouse();
const { client, database } = createTestDatabase();

afterAll(async () => {
  await clickhouse.close();
  await client.close();
});

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

interface ListParams {
  cursor?: string | undefined;
  organizationId: string;
}

const list = ({ cursor, organizationId }: ListParams) =>
  listAuditEvents({
    clickhouse,
    organizationId,
    filter: {},
    cursor,
    limit: 2,
  });

describe("listAuditEvents", () => {
  it("should page through the events of one organization newest first", async () => {
    const [organizationId, otherId] = await Promise.all([
      insertTestProject(database),
      insertTestProject(database),
    ]);
    await Promise.all([
      insertTestAuditEvent({ clickhouse, organizationId, id: "a", occurredAt: daysAgo(3) }),
      insertTestAuditEvent({ clickhouse, organizationId, id: "b", occurredAt: daysAgo(2) }),
      insertTestAuditEvent({ clickhouse, organizationId, id: "c", occurredAt: daysAgo(1) }),
      insertTestAuditEvent({
        clickhouse,
        organizationId: otherId,
        id: "d",
        occurredAt: daysAgo(1),
      }),
    ]);

    const first = await list({ organizationId });
    const second = await list({ organizationId, cursor: first.nextCursor ?? undefined });

    expect(first.data.map((event) => event.id)).toEqual(["c", "b"]);
    expect(second.data.map((event) => event.id)).toEqual(["a"]);
    expect(second.nextCursor).toBeNull();
  });

  it("should hide events older than the retention period", async () => {
    const organizationId = await insertTestProject(database);
    await Promise.all([
      insertTestAuditEvent({ clickhouse, organizationId, id: "kept", occurredAt: daysAgo(89) }),
      insertTestAuditEvent({ clickhouse, organizationId, id: "expired", occurredAt: daysAgo(91) }),
    ]);

    expect((await list({ organizationId })).data.map((event) => event.id)).toEqual(["kept"]);
  });

  it("should reject a cursor it did not issue", async () => {
    await expect(
      list({ organizationId: crypto.randomUUID(), cursor: "not-a-cursor" }),
    ).rejects.toBeInstanceOf(AuditError);
  });
});
