import { describe, expect, it } from "vite-plus/test";

import { parseTelegramStartCommand } from "./parse-telegram-start-command";

const token = "aZ09_-aZ09_-aZ09_-aZ09_-aZ09_-aZ";

describe("parseTelegramStartCommand", () => {
  it("should read the token from a start command", () => {
    expect(parseTelegramStartCommand(`/start ${token}`)).toBe(token);
  });

  it("should read the token when the command mentions the bot", () => {
    expect(parseTelegramStartCommand(`/start@openperf_bot ${token}`)).toBe(token);
  });

  it("should ignore other messages and short tokens", () => {
    expect(parseTelegramStartCommand("hello")).toBeNull();
    expect(parseTelegramStartCommand("/start short")).toBeNull();
    expect(parseTelegramStartCommand(undefined)).toBeNull();
  });
});
