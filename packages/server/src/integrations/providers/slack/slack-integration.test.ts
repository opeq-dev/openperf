import { describe, expect, it } from "bun:test";

import { createFetchMock, createTestIntegrations } from "../../libs/testing";
import { SLACK_AUTHORIZE_URL } from "./constants";

const env = { SLACK_CLIENT_ID: "client", SLACK_CLIENT_SECRET: "secret" };

describe("slackIntegration", () => {
  it("should seal the webhook granted on the callback", async () => {
    const { integrations, openCredentials } = createTestIntegrations({
      env,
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
  it("should send the user to Slack with the state and the callback", () => {
    const { integrations } = createTestIntegrations({ env });
    const url = new URL(
      integrations.connect("slack")?.start({
        state: "state-token",
        callbackUrl: "https://api.test/slack/callback",
      }) ?? "",
    );

    expect(`${url.origin}${url.pathname}`).toBe(SLACK_AUTHORIZE_URL);
    expect(Object.fromEntries(url.searchParams)).toEqual({
      client_id: "client",
      scope: "incoming-webhook",
      redirect_uri: "https://api.test/slack/callback",
      state: "state-token",
    });
  });

  it("should hand back a refusal without exchanging a code", () => {
    const fetch = createFetchMock(Response.json({ ok: true }));
    const { integrations } = createTestIntegrations({ env, fetch });

    expect(
      integrations.connect("slack")?.callback?.({
        query: { error: "access_denied" },
        callbackUrl: "https://api.test/slack/callback",
      }),
    ).toEqual({ error: "access_denied" });
    expect(fetch).not.toHaveBeenCalled();
  });
});
