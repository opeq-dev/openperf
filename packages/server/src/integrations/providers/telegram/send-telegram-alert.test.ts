import { describe, expect, it } from "vite-plus/test";

import { buildTestAlertMessage, createFetchMock } from "../../libs/testing";
import { sendTelegramAlert } from "./send-telegram-alert";

const message = buildTestAlertMessage();

const credentials = { chatId: "-100" };

const config = {
  TELEGRAM_BOT_TOKEN: "123:token",
  TELEGRAM_BOT_USERNAME: "openperf_bot",
  TELEGRAM_WEBHOOK_SECRET: "secret-secret-secret",
};

describe("sendTelegramAlert", () => {
  it("should treat a response with ok false as a failure", async () => {
    const fetch = createFetchMock(Response.json({ ok: false, description: "Bad" }));
    await expect(sendTelegramAlert({ credentials, message, config, fetch })).rejects.toMatchObject({
      kind: "retryable",
    });
  });

  it("should read the retry delay from the body", async () => {
    const fetch = createFetchMock(
      Response.json({ ok: false, parameters: { retry_after: 7 } }, { status: 429 }),
    );
    await expect(sendTelegramAlert({ credentials, message, config, fetch })).rejects.toMatchObject({
      kind: "rate_limited",
      retryAfterSeconds: 7,
    });
  });

  it.each([
    { status: 400, description: "Bad Request: chat not found" },
    { status: 403, description: "Forbidden" },
    { status: 400, description: "Forbidden: bot was kicked from the group chat" },
  ])("should mark a lost chat as permanent on $description", async ({ status, description }) => {
    const fetch = createFetchMock(Response.json({ ok: false, description }, { status }));
    await expect(sendTelegramAlert({ credentials, message, config, fetch })).rejects.toMatchObject({
      kind: "permanent",
    });
  });
});
