import { afterEach, describe, expect, it, vi } from "bun:test";

import { gunzipSync } from "fflate";

import { createFakeFetch, type FakeRequest } from "../testing";
import { KeepaliveBudget, SendPause } from "../transport";
import { ReplayTransport } from "./replay-transport";

const header = {
  activeMs: 0,
  clicks: 0,
  endedAt: 2000,
  errors: 0,
  segment: 0,
  sessionId: "a".repeat(32),
  startedAt: 1000,
  url: "https://app.test/",
  viewport: { height: 800, width: 1280 },
};
const events = [{ data: { href: "https://app.test/" }, timestamp: 1000, type: 4 }];

const createTransport = (respond?: () => Promise<Response> | Response) => {
  const fake = createFakeFetch(respond);
  const pause = new SendPause();
  const transport = new ReplayTransport({
    fetch: fake.fetch,
    keepaliveBudget: new KeepaliveBudget(),
    pause,
    token: "opf_test",
    url: "https://ingest.test/v1/replays",
  });
  return { pause, requests: fake.requests, transport };
};

const readSegment = async (request: FakeRequest | undefined) => {
  const bytes = new Uint8Array(await new Response(request?.body).arrayBuffer());
  const headerEnd = bytes.indexOf(10);

  const sentEvents: unknown = JSON.parse(
    new TextDecoder().decode(gunzipSync(bytes.slice(headerEnd + 1))),
  );
  const sentHeader: unknown = JSON.parse(new TextDecoder().decode(bytes.slice(0, headerEnd)));

  return { events: sentEvents, header: sentHeader };
};

describe("ReplayTransport", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([{ keepalive: false }, { keepalive: true }])(
    "should send the header line and gzip events with the token when keepalive is $keepalive",
    async ({ keepalive }) => {
      const { requests, transport } = createTransport();

      await expect(transport.send({ events, header, keepalive })).resolves.toEqual({
        status: "sent",
      });

      expect(requests[0]).toMatchObject({
        headers: { authorization: "Bearer opf_test", "content-type": "application/octet-stream" },
        keepalive,
        url: "https://ingest.test/v1/replays",
      });
      await expect(readSegment(requests[0])).resolves.toEqual({ events, header });
    },
  );

  it("should send without keepalive when the segment exceeds the keepalive budget", async () => {
    const { requests, transport } = createTransport();
    const bytes = new Uint8Array(90_000);
    crypto.getRandomValues(bytes.subarray(0, 65_536));
    crypto.getRandomValues(bytes.subarray(65_536));
    const noise = Array.from(bytes, (byte) => {
      return { data: byte, timestamp: 1000, type: 3 };
    });

    await transport.send({ events: noise, header, keepalive: true });

    expect(requests[0]?.keepalive).toBe(false);
  });

  it.each([
    { expected: { status: "rejected" }, name: "the token is not accepted", status: 401 },
    { expected: { status: "rejected" }, name: "the origin is not allowed", status: 403 },
    { expected: { status: "rejected" }, name: "replays are not enabled", status: 404 },
    { expected: { status: "failed" }, name: "the segment header is malformed", status: 400 },
    { expected: { status: "failed" }, name: "the request times out", status: 408 },
    { expected: { status: "failed" }, name: "the segment is too large", status: 413 },
    { expected: { status: "failed" }, name: "the server fails", status: 503 },
  ])("should report $expected.status when $name", async ({ expected, status }) => {
    const { transport } = createTransport(() => new Response(null, { status }));

    await expect(transport.send({ events, header, keepalive: false })).resolves.toEqual(expected);
  });

  it("should report failed when the request never reaches the server", async () => {
    const { transport } = createTransport(() => Promise.reject(new TypeError("offline")));

    await expect(transport.send({ events, header, keepalive: false })).resolves.toEqual({
      status: "failed",
    });
  });

  it("should pause replay sending and report failed with the remaining wait when ingest answers 429", async () => {
    vi.useFakeTimers();
    const { pause, requests, transport } = createTransport(() => {
      return new Response(null, { headers: { "retry-after": "30" }, status: 429 });
    });

    await expect(transport.send({ events, header, keepalive: false })).resolves.toEqual({
      retryAfterMs: 30_000,
      status: "failed",
    });

    vi.advanceTimersByTime(10_000);

    await expect(transport.send({ events, header, keepalive: false })).resolves.toEqual({
      retryAfterMs: 20_000,
      status: "failed",
    });

    expect(pause.isActive()).toBe(true);
    expect(requests).toHaveLength(1);
  });
});
