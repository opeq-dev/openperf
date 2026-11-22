import { describe, expect, it, vi } from "vite-plus/test";

import { createFetchMock } from "../../libs/testing";
import type { Fetcher } from "../../types";
import { exchangeDiscordCode } from "./exchange-discord-code";

const config = {
  DISCORD_CLIENT_ID: "client",
  DISCORD_CLIENT_SECRET: "secret",
  DISCORD_BOT_TOKEN: "bot-token",
};

const exchange = { code: "code", redirectUri: "https://api.test/discord/callback", config };

const webhook = {
  id: "W1",
  url: "https://discord.com/api/webhooks/W1/secret",
  channel_id: "C1",
  guild_id: "G1",
};

describe("exchangeDiscordCode", () => {
  it("should throw with the Discord error description when the grant fails", async () => {
    const fetch = createFetchMock(
      Response.json({ error_description: "Invalid code" }, { status: 400 }),
    );
    await expect(exchangeDiscordCode({ ...exchange, fetch })).rejects.toThrow("Invalid code");
  });

  it("should throw when the webhook does not point at Discord", async () => {
    const fetch = createFetchMock(
      Response.json({ webhook: { ...webhook, url: "https://evil.test/api/webhooks/W1/secret" } }),
    );
    await expect(exchangeDiscordCode({ ...exchange, fetch })).rejects.toThrow(
      "discord did not grant a webhook",
    );
  });

  it("should connect the channel without a workspace when the guild is missing", async () => {
    const fetch = vi
      .fn<Fetcher>()
      .mockResolvedValueOnce(Response.json({ webhook }))
      .mockResolvedValueOnce(Response.json([]));
    await expect(exchangeDiscordCode({ ...exchange, fetch })).resolves.toMatchObject({
      externalId: "W1",
      workspace: null,
    });
  });

  it("should name the channel from the guild channel list", async () => {
    const fetch = vi
      .fn<Fetcher>()
      .mockResolvedValueOnce(Response.json({ webhook, guild: { name: "Shop" } }))
      .mockResolvedValueOnce(Response.json([{ id: "C1", name: "alerts" }]));
    await expect(exchangeDiscordCode({ ...exchange, fetch })).resolves.toEqual({
      externalId: "W1",
      name: "#alerts",
      workspace: "Shop",
      credentials: { webhookUrl: webhook.url },
    });
  });
});
