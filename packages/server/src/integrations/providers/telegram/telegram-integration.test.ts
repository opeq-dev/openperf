import { describe, expect, it } from "bun:test";

import { createFetchMock, createTestIntegrations } from "../../libs/testing";

const fetch = createFetchMock(Response.json({ ok: true }));

const { integrations, openCredentials } = createTestIntegrations({
  env: {
    TELEGRAM_BOT_TOKEN: "123:token",
    TELEGRAM_BOT_USERNAME: "openperf_bot",
    TELEGRAM_WEBHOOK_SECRET: "webhook-secret-0000",
  },
  fetch,
});

describe("telegramIntegration", () => {
  it("should accept an update only with the webhook secret header", () => {
    const inbound = integrations.inbound("telegram");
    expect(inbound?.verify({ "x-telegram-bot-api-secret-token": "webhook-secret-0000" })).toBe(
      true,
    );
    expect(inbound?.verify({ "x-telegram-bot-api-secret-token": "webhook-secret-0001" })).toBe(
      false,
    );
    expect(inbound?.verify({})).toBe(false);
  });

  it("should seal the chat of a group that connects", () => {
    const event = integrations.inbound("telegram")?.receive({
      message: {
        chat: { id: -100, type: "supergroup", title: "Ops" },
        text: "/start aZ09_-aZ09_-aZ09_-aZ09_-aZ09_-aZ",
      },
    });
    expect(openCredentials(event?.type === "connect" ? event.channel.credentials : "")).toEqual({
      chatId: "-100",
    });
  });

  it("should seal the credentials of a group that migrates to a supergroup", () => {
    const event = integrations.inbound("telegram")?.receive({
      message: { chat: { id: -1, type: "group" }, migrate_to_chat_id: -2 },
    });
    expect(event).toMatchObject({ type: "migrate", fromExternalId: "-1", toExternalId: "-2" });
    expect(openCredentials(event?.type === "migrate" ? event.credentials : "")).toEqual({
      chatId: "-2",
    });
  });

  it.each([
    {
      kind: "a status",
      update: {
        my_chat_member: { chat: { id: -1, type: "group" }, new_chat_member: { status: "left" } },
      },
      expected: { type: "status", externalId: "-1", error: "The bot was removed from the chat" },
    },
    { kind: "an unknown", update: { edited_message: { text: "hi" } }, expected: null },
  ])("should pass $kind update through unchanged", ({ update, expected }) => {
    expect(integrations.inbound("telegram")?.receive(update)).toEqual(expected);
  });

  it("should send the user to add the bot to a group with the state", () => {
    expect(
      integrations.connect("telegram")?.start({
        state: "state-token",
        callbackUrl: "https://api.test/telegram/callback",
      }),
    ).toBe("https://t.me/openperf_bot?startgroup=state-token");
  });

  it("should register the inbound webhook with the bot", async () => {
    await integrations.inbound("telegram")?.register("https://api.test/telegram");
    expect(fetch.mock.calls[0]?.[0]).toContain("/bot123:token/setWebhook");
  });
});
