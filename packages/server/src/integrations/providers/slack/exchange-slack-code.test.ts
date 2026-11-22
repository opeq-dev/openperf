import { describe, expect, it } from "vite-plus/test";

import { createFetchMock } from "../../libs/testing";
import { exchangeSlackCode } from "./exchange-slack-code";

const exchange = {
  code: "code",
  redirectUri: "https://api.test/slack/callback",
  config: { SLACK_CLIENT_ID: "client", SLACK_CLIENT_SECRET: "secret" },
};

const grant = {
  ok: true,
  team: { id: "T1", name: "Acme" },
  incoming_webhook: {
    url: "https://hooks.slack.com/services/T1/B1/secret",
    channel: "#alerts",
    channel_id: "C1",
  },
};

describe("exchangeSlackCode", () => {
  it("should throw with the Slack error when the grant is not ok", async () => {
    const fetch = createFetchMock(Response.json({ ok: false, error: "invalid_code" }));
    await expect(exchangeSlackCode({ ...exchange, fetch })).rejects.toThrow("invalid_code");
  });

  it.each([
    {
      reason: "points outside Slack",
      patch: { incoming_webhook: { ...grant.incoming_webhook, url: "https://evil.test/hook" } },
    },
    { reason: "has no team", patch: { team: null } },
  ])("should refuse a grant whose webhook $reason", async ({ patch }) => {
    const fetch = createFetchMock(Response.json({ ...grant, ...patch }));
    await expect(exchangeSlackCode({ ...exchange, fetch })).rejects.toThrow(
      "slack did not grant a webhook",
    );
  });

  it("should connect the webhook channel within its team", async () => {
    const fetch = createFetchMock(Response.json(grant));
    await expect(exchangeSlackCode({ ...exchange, fetch })).resolves.toEqual({
      externalId: "T1:C1",
      name: "#alerts",
      workspace: "Acme",
      credentials: { webhookUrl: grant.incoming_webhook.url },
    });
  });
});
