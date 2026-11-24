import { afterAll, describe, expect, it } from "vite-plus/test";

import { createTestClickhouse } from "../testing";
import { AUDIT_EVENTS_TABLE } from "./constants";
import { deleteOrganizationAuditEvents } from "./delete-organization-audit-events";
import { insertTestAuditEvent } from "./testing";

const clickhouse = createTestClickhouse();

afterAll(async () => {
  await clickhouse.close();
});

const countEvents = async (organizationId: string) => {
  const [row] = await clickhouse.read<{ total: string }>(
    `SELECT count() AS total FROM ${AUDIT_EVENTS_TABLE} WHERE organization_id = {organizationId:String}`,
    { organizationId },
  );

  return Number(row?.total ?? 0);
};

describe("deleteOrganizationAuditEvents", () => {
  it("should delete only the events of the given organization", async () => {
    const deleted = crypto.randomUUID();
    const kept = crypto.randomUUID();
    await insertTestAuditEvent({ clickhouse, id: crypto.randomUUID(), organizationId: deleted });
    await insertTestAuditEvent({ clickhouse, id: crypto.randomUUID(), organizationId: kept });

    await deleteOrganizationAuditEvents({ clickhouse, organizationId: deleted });

    expect([await countEvents(deleted), await countEvents(kept)]).toEqual([0, 1]);
  });
});
