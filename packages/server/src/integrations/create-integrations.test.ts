import { randomBytes } from "node:crypto";

import { describe, expect, it } from "vite-plus/test";

import { sealSecret } from "../platform/secrets";
import { createIntegrations } from "./create-integrations";
import { buildTestAlertMessage, createFetchMock } from "./libs/testing";

const env = { SLACK_CLIENT_ID: "client", SLACK_CLIENT_SECRET: "secret" };

const key = randomBytes(32).toString("base64");

describe("createIntegrations", () => {
  it("should report what each configured provider can do once the encryption key is set", () => {
    const integrations = createIntegrations({
      env: { ...env, INTEGRATIONS_ENCRYPTION_KEY: randomBytes(32).toString("base64") },
    });
    expect(integrations.providers).toContainEqual({
      provider: "slack",
      connect: "oauth",
      capabilities: ["alerts"],
    });
    expect(integrations.providers).toContainEqual({
      provider: "telegram",
      connect: null,
      capabilities: [],
    });
    expect(integrations.alerts("slack")).not.toBeNull();
    expect(integrations.issues("slack")).toBeNull();
  });

  it("should turn every provider off without the encryption key", () => {
    const integrations = createIntegrations({ env });
    expect(integrations.providers.map((info) => info.connect)).toEqual(
      integrations.providers.map(() => null),
    );
    expect(integrations.connect("slack")).toBeNull();
  });

  it.each([
    {
      provider: "discord",
      value: { webhookUrl: "https://discord.com/api/v10/channels/1/messages" },
    },
    { provider: "slack", value: { webhookUrl: "https://evil.test/hook" } },
    { provider: "telegram", value: { chatId: "" } },
    { provider: "linear", value: { webhookUrl: "https://x.test" } },
  ] as const)(
    "should refuse invalid $provider credentials before calling the provider",
    async ({ provider, value }) => {
      const fetch = createFetchMock(Response.json({ ok: true }));
      const integrations = createIntegrations({
        env: {
          ...env,
          DISCORD_CLIENT_ID: "client",
          DISCORD_CLIENT_SECRET: "secret",
          DISCORD_BOT_TOKEN: "bot",
          TELEGRAM_BOT_TOKEN: "123:token",
          TELEGRAM_BOT_USERNAME: "openperf_bot",
          TELEGRAM_WEBHOOK_SECRET: "webhook-secret-0000",
          LINEAR_CLIENT_ID: "client",
          LINEAR_CLIENT_SECRET: "secret",
          INTEGRATIONS_ENCRYPTION_KEY: key,
        },
        fetch,
      });
      const credentials = sealSecret({ key, value });
      await expect(
        provider === "linear"
          ? integrations.issues(provider)?.listTeams(credentials)
          : integrations.alerts(provider)?.send({ credentials, message: buildTestAlertMessage() }),
      ).rejects.toMatchObject({ kind: "rejected", message: "Integration credentials are invalid" });
      expect(fetch).not.toHaveBeenCalled();
    },
  );
});
