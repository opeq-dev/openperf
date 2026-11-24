import { describe, expect, it } from "bun:test";

import { createFetchMock, createTestIntegrations } from "../../libs/testing";

describe("discordIntegration", () => {
  it("should exchange the code of a callback with the Discord app", async () => {
    const fetch = createFetchMock(
      Response.json({ error_description: "Invalid code" }, { status: 400 }),
    );
    const { integrations } = createTestIntegrations({
      env: {
        DISCORD_CLIENT_ID: "client",
        DISCORD_CLIENT_SECRET: "secret",
        DISCORD_BOT_TOKEN: "bot",
      },
      fetch,
    });
    const callback = integrations.connect("discord")?.callback?.({
      query: { code: "code", state: "state-token" },
      callbackUrl: "https://api.test/discord/callback",
    });

    await expect(
      callback && "complete" in callback ? callback.complete() : Promise.resolve(null),
    ).rejects.toThrow("Invalid code");
    const body = fetch.mock.calls[0]?.[1]?.body;
    expect(body instanceof URLSearchParams ? body.get("client_id") : null).toBe("client");
  });
});
