import { describe, expect, it } from "vite-plus/test";

import { createFetchMock } from "../../libs/testing";
import { registerTelegramWebhook } from "./register-telegram-webhook";

const config = {
  TELEGRAM_BOT_TOKEN: "123:token",
  TELEGRAM_BOT_USERNAME: "openperf_bot",
  TELEGRAM_WEBHOOK_SECRET: "secret-secret-secret",
};

describe("registerTelegramWebhook", () => {
  it("should register the webhook with the secret and the chat member updates", async () => {
    const fetch = createFetchMock(Response.json({ ok: true }));
    await registerTelegramWebhook({ config, url: "https://api.test/telegram", fetch });
    const [url, init] = fetch.mock.calls[0] ?? [];
    expect(url).toContain(`/bot${config.TELEGRAM_BOT_TOKEN}/setWebhook`);
    const body: unknown = JSON.parse(typeof init?.body === "string" ? init.body : "");
    expect(body).toMatchObject({
      url: "https://api.test/telegram",
      secret_token: config.TELEGRAM_WEBHOOK_SECRET,
    });
    expect(body).toHaveProperty("allowed_updates", expect.arrayContaining(["my_chat_member"]));
  });

  it("should throw when Telegram rejects the webhook", async () => {
    const fetch = createFetchMock(
      Response.json({ ok: false, description: "bad webhook" }, { status: 400 }),
    );
    await expect(
      registerTelegramWebhook({ config, url: "https://api.test/telegram", fetch }),
    ).rejects.toMatchObject({
      name: "IntegrationError",
      kind: "rejected",
      message: 'telegram responded 400: {"ok":false,"description":"bad webhook"}',
    });
  });
});
