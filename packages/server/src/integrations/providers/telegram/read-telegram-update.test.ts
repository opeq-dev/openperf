import { describe, expect, it } from "bun:test";

import { readTelegramUpdate } from "./read-telegram-update";

const token = "aZ09_-aZ09_-aZ09_-aZ09_-aZ09_-aZ";

describe("readTelegramUpdate", () => {
  it("should connect a group from the start command", () => {
    const event = readTelegramUpdate({
      message: { chat: { id: -100, type: "supergroup", title: "Ops" }, text: `/start ${token}` },
    });
    expect(event).toMatchObject({
      type: "connect",
      token,
      channel: { externalId: "-100", name: "Ops", credentials: { chatId: "-100" } },
    });
  });

  it.each([
    {
      organizationName: "Acme",
      text: "Connected to Acme. Alerts routed to this chat will arrive here.",
    },
    { organizationName: null, text: "This link has expired. Create a new one in OpenPerf." },
  ])(
    "should reply in the chat after connecting to $organizationName",
    ({ organizationName, text }) => {
      const event = readTelegramUpdate({
        message: { chat: { id: -100, type: "group" }, text: `/start ${token}` },
      });
      expect(event?.type === "connect" ? event.reply(organizationName) : null).toEqual({
        method: "sendMessage",
        chat_id: -100,
        text,
      });
    },
  );

  it("should name a group without a title after Telegram", () => {
    const event = readTelegramUpdate({
      message: { chat: { id: -100, type: "group" }, text: `/start ${token}` },
    });
    expect(event).toMatchObject({ type: "connect", channel: { name: "Telegram chat" } });
  });

  it("should ignore a start command in a private chat", () => {
    expect(
      readTelegramUpdate({
        message: { chat: { id: 1, type: "private" }, text: `/start ${token}` },
      }),
    ).toBeNull();
  });

  it("should move a group to its supergroup", () => {
    expect(
      readTelegramUpdate({ message: { chat: { id: -1, type: "group" }, migrate_to_chat_id: -2 } }),
    ).toEqual({
      type: "migrate",
      fromExternalId: "-1",
      toExternalId: "-2",
      credentials: { chatId: "-2" },
    });
  });

  it("should flag a chat the bot was removed from", () => {
    expect(
      readTelegramUpdate({
        my_chat_member: { chat: { id: -1, type: "group" }, new_chat_member: { status: "left" } },
      }),
    ).toEqual({ type: "status", externalId: "-1", error: "The bot was removed from the chat" });
  });

  it.each(["member", "administrator"])(
    "should clear the chat error when the bot becomes a %s",
    (status) => {
      expect(
        readTelegramUpdate({
          my_chat_member: { chat: { id: -1, type: "group" }, new_chat_member: { status } },
        }),
      ).toEqual({ type: "status", externalId: "-1", error: null });
    },
  );

  it("should ignore a malformed update", () => {
    expect(readTelegramUpdate({ message: { chat: "nope" } })).toBeNull();
  });
});
