import { afterAll, describe, expect, it } from "vite-plus/test";

import { createTestClickhouse } from "../testing";
import { findAuditEvent } from "./find-audit-event";
import { insertTestAuditEvent } from "./testing";

const clickhouse = createTestClickhouse();

afterAll(async () => {
  await clickhouse.close();
});

describe("findAuditEvent", () => {
  it("should find an event only within its own organization", async () => {
    const [organizationId, otherId, id] = [
      crypto.randomUUID(),
      crypto.randomUUID(),
      crypto.randomUUID(),
    ];
    await insertTestAuditEvent({ clickhouse, organizationId, id });

    expect(await findAuditEvent({ clickhouse, organizationId, id })).toMatchObject({ id });
    expect(await findAuditEvent({ clickhouse, organizationId: otherId, id })).toBeNull();
  });
});
