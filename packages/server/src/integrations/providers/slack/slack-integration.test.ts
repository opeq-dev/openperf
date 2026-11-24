import { describe, expect, it } from "vite-plus/test";

import { createFetchMock, createTestIntegrations } from "../../libs/testing";

describe("slackIntegration", () => {
  it("should seal the webhook granted on the callback", async () => {
    const { integrations, openCredentials } = createTestIntegrations({
      env: { SLACK_CLIENT_ID: "client", SLACK_CLIENT_SECRET: "secret" },
      fetch: createFetchMock(
        Response.json({
          ok: true,
          team: { id: "T1", name: "Acme" },
          incoming_webhook: {
            url: "https://hooks.slack.com/services/T/B/x",
            channel: "#alerts",
            channel_id: "C1",
          },
        }),
      ),
    });
    const callback = integrations.connect("slack")?.callback?.({
      query: { code: "code", state: "state-token" },
      callbackUrl: "https://api.test/slack/callback",
    });
    const channel = callback && "complete" in callback ? await callback.complete() : null;
    expect(callback).toMatchObject({ state: "state-token" });
    expect(
      openCredentials(channel && "credentials" in channel ? channel.credentials : null),
    ).toEqual({
      webhookUrl: "https://hooks.slack.com/services/T/B/x",
    });
  });
});
