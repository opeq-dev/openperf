import { afterEach, beforeEach, describe, expect, it, vi } from "bun:test";

import { createFakeFetch, readRequestBody } from "../testing";
import { KEEPALIVE_BUDGET_BYTES, MAX_BATCH_SIZE } from "./constants";
import { KeepaliveBudget } from "./keepalive-budget";
import { SendPause } from "./send-pause";
import { Transport } from "./transport";

interface CreateTransportParams {
  encode?: (items: number[]) => string;
  keepaliveBudget?: KeepaliveBudget;
  pause?: SendPause;
  respond?: () => Response;
}

const createNoise = (length: number) => {
  return Array.from(crypto.getRandomValues(new Uint8Array(length)), (byte) => {
    return String.fromCodePoint(33 + (byte % 90));
  }).join("");
};

const createTransport = ({
  encode = (items) => JSON.stringify(items),
  keepaliveBudget = new KeepaliveBudget(),
  pause = new SendPause(),
  respond,
}: CreateTransportParams = {}) => {
  const fake = createFakeFetch(respond);
  const transport = new Transport<number>({
    encode,
    fetch: fake.fetch,
    keepaliveBudget,
    pause,
    token: "opf_test",
    url: "https://ingest.test/v1/logs",
  });
  return { requests: fake.requests, transport };
};

describe("Transport", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("should send a gzip batch with the token when the flush interval passes", async () => {
    const { requests, transport } = createTransport();
    transport.add(1);
    transport.add(2);

    vi.advanceTimersByTime(5000);
    await Promise.resolve();

    expect(requests).toHaveLength(1);
    expect(requests[0]?.headers).toMatchObject({
      authorization: "Bearer opf_test",
      "content-encoding": "gzip",
    });
    expect(await Promise.all(requests.map((request) => readRequestBody(request)))).toEqual([
      "[1,2]",
    ]);
  });

  it("should send at once when the queue reaches the batch size", async () => {
    const { requests, transport } = createTransport();

    Array.from({ length: MAX_BATCH_SIZE }, (_, index) => transport.add(index));
    vi.advanceTimersByTime(0);
    await Promise.resolve();

    expect(requests).toHaveLength(1);
  });

  it("should send every item in batches of at most the batch size when flushed", async () => {
    const { requests, transport } = createTransport();
    const items = Array.from({ length: MAX_BATCH_SIZE * 2 + 1 }, (_, index) => index);
    items.forEach((item) => transport.add(item));

    await transport.flush();

    expect(await Promise.all(requests.map((request) => readRequestBody(request)))).toEqual(
      [0, 1, 2].map((index) => {
        return JSON.stringify(items.slice(index * MAX_BATCH_SIZE, (index + 1) * MAX_BATCH_SIZE));
      }),
    );
  });

  it("should drop the batch when ingest fails", async () => {
    const { requests, transport } = createTransport({
      respond: () => new Response(null, { status: 503 }),
    });
    transport.add(1);
    await transport.flush();

    vi.advanceTimersByTime(60_000);
    await Promise.resolve();

    expect(requests).toHaveLength(1);
  });

  it("should send queued items at once with keepalive when flushed", async () => {
    const { requests, transport } = createTransport();
    transport.add(1);

    await transport.flush();

    expect(requests.map((request) => request.keepalive)).toEqual([true]);
    expect(await Promise.all(requests.map((request) => readRequestBody(request)))).toEqual(["[1]"]);
  });

  it("should keep keepalive for a batch that fits the budget only once compressed", async () => {
    const body = JSON.stringify(
      Array.from({ length: 2000 }, (_, index) => ({ index, message: "card declined" })),
    );
    const { requests, transport } = createTransport({ encode: () => body });
    transport.add(1);

    await transport.flush();

    expect(body.length).toBeGreaterThan(KEEPALIVE_BUDGET_BYTES);
    expect(requests.map((request) => request.keepalive)).toEqual([true]);
    expect(await Promise.all(requests.map((request) => readRequestBody(request)))).toEqual([body]);
  });

  it("should send without keepalive once both transports together exceed the keepalive budget", async () => {
    const keepaliveBudget = new KeepaliveBudget();
    const logs = createTransport({ encode: () => createNoise(45_000), keepaliveBudget });
    const traces = createTransport({ encode: () => createNoise(45_000), keepaliveBudget });
    logs.transport.add(1);
    traces.transport.add(1);

    await Promise.all([logs.transport.flush(), traces.transport.flush()]);

    expect([...logs.requests, ...traces.requests].map((request) => request.keepalive)).toEqual([
      true,
      false,
    ]);
  });

  it("should send nothing from either transport while ingest asks to wait, and drop what queued up", async () => {
    const pause = new SendPause();
    const logs = createTransport({
      pause,
      respond: () => new Response(null, { headers: { "retry-after": "30" }, status: 429 }),
    });
    const traces = createTransport({ pause });
    logs.transport.add(1);
    await logs.transport.flush();

    logs.transport.add(2);
    traces.transport.add(3);
    vi.advanceTimersByTime(29_000);
    await Promise.resolve();
    traces.transport.add(4);
    vi.advanceTimersByTime(6000);
    await Promise.resolve();

    expect(logs.requests).toHaveLength(1);
    expect(await Promise.all(traces.requests.map((request) => readRequestBody(request)))).toEqual([
      "[4]",
    ]);
  });
});
