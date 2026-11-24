import { afterAll, describe, expect, it } from "bun:test";

import { createTestClickhouse } from "../testing";
import { AUDIT_EVENTS_TABLE } from "./constants";
import { recordAuditEvents } from "./record-audit-events";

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

describe("recordAuditEvents", () => {
  it("should land events written in the background", async () => {
    const organizationId = crypto.randomUUID();

    await recordAuditEvents({
      clickhouse,
      confirm: false,
      context: {
        organizationId,
        actor: { type: "api_token", id: "token-1", label: "CI" },
        oauthClient: null,
        source: "mcp",
        ip: null,
        userAgent: null,
        requestId: null,
      },
      events: [
        {
          action: "mcp.tool_called",
          target: { type: "mcp_tool", id: "list_logs", label: "list_logs" },
        },
      ],
    });

    while ((await countEvents(organizationId)) < 1) {
      await Bun.sleep(50);
    }
    expect(await countEvents(organizationId)).toBe(1);
  });
});
