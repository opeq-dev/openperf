import { describe, expect, it, vi } from "vite-plus/test";

import type { WebhookPayload } from "../../../platform/postgres";
import { sendWebhookRequest } from "./send-webhook-request";
import type { WebhookFetcher } from "./types";

const payload: WebhookPayload = {
  id: "01JWEBHOOKEVENT",
  type: "webhook.test",
  createdAt: "2026-11-06T00:00:00.000Z",
  organization: { id: "org", slug: "acme" },
  project: null,
  data: { webhookId: "wh" },
};

const publicLookup = () => Promise.resolve([{ address: "93.184.216.34", family: 4 }]);

const send = (fetch: WebhookFetcher, lookup = publicLookup) =>
  sendWebhookRequest({
    url: "https://example.com/hooks",
    secret: "whsec_MfKQ9r8GKYqrTwjUPD8ILPZIo2LaLaSw",
    payload,
    fetch,
    lookup,
    now: new Date("2026-11-06T00:00:00.000Z"),
  });

describe("sendWebhookRequest", () => {
  it("should send a signed request to the checked address without following redirects", async () => {
    const fetch = vi.fn<WebhookFetcher>(() => Promise.resolve(new Response("ok")));

    const attempt = await send(fetch);

    const [url, init] = fetch.mock.calls[0] ?? [];
    const headers = new Headers(init?.headers);

    expect(attempt).toMatchObject({ error: null, final: false, responseStatus: 200 });
    expect(url).toBe("https://93.184.216.34/hooks");
    expect(init).toMatchObject({
      redirect: "manual",
      body: JSON.stringify(payload),
      tls: { serverName: "example.com" },
    });
    expect(Object.fromEntries(headers)).toMatchObject({
      host: "example.com",
      "webhook-id": payload.id,
      "webhook-timestamp": "1793923200",
    });
    expect(headers.get("webhook-signature")).toMatch(/^v1,/u);
  });

  it("should give up without a request when the host resolves to a private address", async () => {
    const fetch = vi.fn<WebhookFetcher>(() => Promise.resolve(new Response("ok")));

    const attempt = await send(fetch, () =>
      Promise.resolve([
        { address: "93.184.216.34", family: 4 },
        { address: "10.0.0.5", family: 4 },
      ]),
    );

    expect(attempt.final).toBe(true);
    expect(attempt.error).toContain("10.0.0.5");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("should report a retryable error when the endpoint does not answer with 2xx", async () => {
    const attempt = await send(() => Promise.resolve(new Response("down", { status: 503 })));

    expect(attempt).toMatchObject({ final: false, responseStatus: 503, responseBody: "down" });
    expect(attempt.error).not.toBeNull();
  });

  it("should treat a redirect as a failed attempt", async () => {
    const attempt = await send(() =>
      Promise.resolve(
        new Response(null, { status: 302, headers: { location: "http://127.0.0.1" } }),
      ),
    );

    expect(attempt).toMatchObject({ final: false, responseStatus: 302 });
    expect(attempt.error).not.toBeNull();
  });

  it("should connect to a pinned IPv6 address", async () => {
    const fetch = vi.fn<WebhookFetcher>(() => Promise.resolve(new Response("ok")));

    await send(fetch, () => Promise.resolve([{ address: "2606:4700:4700::1111", family: 6 }]));

    expect(fetch).toHaveBeenCalledWith("https://[2606:4700:4700::1111]/hooks", expect.anything());
  });

  it("should keep only the start of a long response body", async () => {
    const attempt = await send(() => Promise.resolve(new Response("x".repeat(10_000))));

    expect(attempt.responseBody).toHaveLength(2048);
  });

  it("should report a retryable error when the request fails", async () => {
    const attempt = await send(() => Promise.reject(new Error("connect ECONNREFUSED")));

    expect(attempt).toMatchObject({
      final: false,
      error: "connect ECONNREFUSED",
      responseStatus: null,
    });
  });
});
