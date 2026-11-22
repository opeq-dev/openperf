import { describe, expect, it } from "vite-plus/test";

import { buildTestAlertMessage, createFetchMock } from "../../libs/testing";
import { sendDiscordAlert } from "./send-discord-alert";

const send = (response: Response) => {
  const fetch = createFetchMock(response);
  const sent = sendDiscordAlert({
    credentials: { webhookUrl: "https://discord.com/api/webhooks/W1/secret" },
    message: buildTestAlertMessage(),
    fetch,
  });
  return { fetch, sent };
};

describe("sendDiscordAlert", () => {
  it("should wait for Discord to confirm the message", async () => {
    const { fetch, sent } = send(new Response(null, { status: 204 }));
    await sent;
    expect(fetch.mock.calls[0]?.[0]).toBe("https://discord.com/api/webhooks/W1/secret?wait=true");
  });

  it("should read the retry delay from the body", async () => {
    await expect(
      send(Response.json({ retry_after: 1.5 }, { status: 429 })).sent,
    ).rejects.toMatchObject({ kind: "rate_limited", retryAfterSeconds: 2 });
  });

  it("should mark a removed webhook as permanent", async () => {
    await expect(
      send(Response.json({ message: "Unknown Webhook" }, { status: 404 })).sent,
    ).rejects.toMatchObject({
      kind: "permanent",
      message: "discord responded 404: Unknown Webhook",
    });
  });
});
