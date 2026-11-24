import { describe, expect, it, vi } from "bun:test";

import {
  IngestProjectQuotaError,
  IngestQueueFullError,
  IngestQueueUnavailableError,
  IngestRequestTooLargeError,
} from "@openperf/server/ingest";
import {
  MalformedOtlpBodyError,
  OversizedOtlpBodyError,
  UnsupportedOtlpEncodingError,
} from "@openperf/server/otlp";
import { inboundFilters } from "@openperf/shared";

import { BodyTooLargeError } from "../http/body-too-large-error";
import { MalformedContentEncodingError } from "../http/malformed-content-encoding-error";
import { UnsupportedContentEncodingError } from "../http/unsupported-content-encoding-error";
import { IngestDeduplicator } from "../idempotency/ingest-deduplicator";
import { createMemoryRedis } from "../testing/create-memory-redis";
import { otlpRoute, type RouteDeps } from "./otlp-route";

const createDeps = (overrides: Partial<RouteDeps> = {}) => ({
  deduplicator: new IngestDeduplicator({ redis: createMemoryRedis(), windowMs: 900_000 }),
  ingest: {
    ingestLogs: vi.fn<RouteDeps["ingest"]["ingestLogs"]>(() =>
      Promise.resolve({ rejectedLogRecords: 0 }),
    ),
    ingestTraces: vi.fn<RouteDeps["ingest"]["ingestTraces"]>(() =>
      Promise.resolve({ rejectedSpans: 0 }),
    ),
  },
  ipLimiter: { consume: vi.fn<RouteDeps["ipLimiter"]["consume"]>(() => Promise.resolve(null)) },
  isTrustedProxy: () => false,
  limiter: { consume: vi.fn<RouteDeps["limiter"]["consume"]>(() => Promise.resolve(null)) },
  resolveKey: vi.fn<RouteDeps["resolveKey"]>(() =>
    Promise.resolve({
      projectId: "project",
      allowedOrigins: [],
      filteredQueryParams: null,
      inboundFilters: [...inboundFilters],
    }),
  ),
  maxBodyBytes: 1024,
  ...overrides,
});

const send = (deps: RouteDeps, init: RequestInit = {}) =>
  otlpRoute(deps, "traces")(
    new Request("http://localhost/v1/traces", { method: "POST", body: "{}", ...init }),
    { requestIP: () => ({ address: "10.0.0.1", family: "IPv4", port: 1 }) },
  );

const failingWith = (error: unknown) =>
  createDeps({
    ingest: { ingestLogs: () => Promise.reject(error), ingestTraces: () => Promise.reject(error) },
  });

describe("OTLP route", () => {
  it("should hand the decoded payload and the project's filter to the signal's ingest", async () => {
    const deps = createDeps({
      resolveKey: () =>
        Promise.resolve({
          projectId: "project",
          allowedOrigins: [],
          filteredQueryParams: ["invite"],
          inboundFilters: [...inboundFilters],
        }),
    });
    const response = await send(deps, {
      headers: { "content-type": "application/json", "user-agent": "otel" },
    });
    expect(response.status).toBe(200);
    expect(deps.ingest.ingestLogs).not.toHaveBeenCalled();
    expect(deps.ingest.ingestTraces).toHaveBeenCalledWith({
      projectId: "project",
      filteredQueryParams: ["invite"],
      inboundFilters: [...inboundFilters],
      body: new TextEncoder().encode("{}"),
      contentType: "application/json",
      context: { clientAddress: "10.0.0.1", userAgent: "otel" },
    });
    expect(deps.limiter.consume).toHaveBeenCalledWith("project");
    expect(deps.ipLimiter.consume).toHaveBeenCalledWith("ip:10.0.0.1");
  });

  it("should reject a rate limited project until its window resets", async () => {
    const deps = createDeps({ limiter: { consume: () => Promise.resolve(41_200) } });
    const response = await send(deps);
    expect(response.status).toBe(429);
    expect(response.headers.get("retry-after")).toBe("42");
    expect(deps.ingest.ingestTraces).not.toHaveBeenCalled();
  });

  it("should reject a rate limited IP before looking up its key", async () => {
    const deps = createDeps({ ipLimiter: { consume: () => Promise.resolve(1000) } });
    const response = await send(deps);
    expect(response.status).toBe(429);
    expect(response.headers.get("retry-after")).toBe("1");
    expect(deps.resolveKey).not.toHaveBeenCalled();
    expect(deps.limiter.consume).not.toHaveBeenCalled();
    expect(deps.ingest.ingestTraces).not.toHaveBeenCalled();
  });

  it("should count an unknown key against the client address instead of a project", async () => {
    const deps = createDeps({ resolveKey: () => Promise.resolve(null) });
    expect((await send(deps)).status).toBe(401);
    expect(deps.ipLimiter.consume).toHaveBeenCalledWith("ip:10.0.0.1");
    expect(deps.limiter.consume).not.toHaveBeenCalled();
  });

  it("should answer 403 without ingesting when the browser origin is outside the allow-list", async () => {
    const deps = createDeps({
      resolveKey: () =>
        Promise.resolve({
          projectId: "project",
          allowedOrigins: ["https://app.test"],
          filteredQueryParams: null,
          inboundFilters: [...inboundFilters],
        }),
    });
    const response = await send(deps, { headers: { origin: "https://evil.test" } });
    expect(response.status).toBe(403);
    expect(deps.ingest.ingestTraces).not.toHaveBeenCalled();
  });

  it("should answer success without ingesting when a crawler runs the browser SDK", async () => {
    const deps = createDeps();
    const response = await send(deps, {
      headers: {
        origin: "https://shop.example",
        "user-agent": "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
      },
    });

    expect(response.status).toBe(200);
    expect(deps.ingest.ingestTraces).not.toHaveBeenCalled();
  });

  it("should ingest what a crawler sends when the project turns the crawler filter off", async () => {
    const deps = createDeps({
      resolveKey: () =>
        Promise.resolve({
          projectId: "project",
          allowedOrigins: [],
          filteredQueryParams: null,
          inboundFilters: ["browser_extensions", "known_noise"],
        }),
    });
    await send(deps, {
      headers: {
        origin: "https://shop.example",
        "user-agent": "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
      },
    });

    expect(deps.ingest.ingestTraces).toHaveBeenCalledOnce();
  });

  it("should ingest from a server whose user agent looks like a crawler", async () => {
    const deps = createDeps();
    await send(deps, { headers: { "user-agent": "acme-crawler/1.0" } });

    expect(deps.ingest.ingestTraces).toHaveBeenCalledOnce();
  });

  it("should answer success for a repeated body without ingesting it again", async () => {
    const deps = createDeps();
    await send(deps);
    const response = await send(deps);
    expect(response.status).toBe(200);
    expect(deps.ingest.ingestTraces).toHaveBeenCalledTimes(1);
  });

  it.each([
    { name: "a full queue", error: new IngestQueueFullError() },
    { name: "an unavailable queue", error: new IngestQueueUnavailableError() },
  ])("should ingest a retry after $name", async ({ error }) => {
    const ingestTraces = vi
      .fn<RouteDeps["ingest"]["ingestTraces"]>()
      .mockRejectedValueOnce(error)
      .mockResolvedValue({ rejectedSpans: 0 });
    const deps = createDeps({
      ingest: { ingestLogs: () => Promise.resolve({ rejectedLogRecords: 0 }), ingestTraces },
    });
    expect((await send(deps)).status).not.toBe(200);
    expect((await send(deps)).status).toBe(200);
    expect(ingestTraces).toHaveBeenCalledTimes(2);
  });

  it("should ingest the same body from different projects", async () => {
    const ingestTraces = vi.fn<RouteDeps["ingest"]["ingestTraces"]>(() =>
      Promise.resolve({ rejectedSpans: 0 }),
    );
    const deps = createDeps({
      ingest: {
        ingestLogs: vi.fn<RouteDeps["ingest"]["ingestLogs"]>(() =>
          Promise.resolve({ rejectedLogRecords: 0 }),
        ),
        ingestTraces,
      },
      resolveKey: vi
        .fn<RouteDeps["resolveKey"]>()
        .mockResolvedValueOnce({
          projectId: "first",
          allowedOrigins: [],
          filteredQueryParams: null,
          inboundFilters: [...inboundFilters],
        })
        .mockResolvedValueOnce({
          projectId: "second",
          allowedOrigins: [],
          filteredQueryParams: null,
          inboundFilters: [...inboundFilters],
        }),
    });
    await send(deps);
    await send(deps);
    expect(ingestTraces.mock.calls.map(([payload]) => payload.projectId)).toEqual([
      "first",
      "second",
    ]);
  });

  it("should still answer success when marking the body as delivered fails", async () => {
    const deps = createDeps({
      deduplicator: new IngestDeduplicator({
        redis: {
          send: (command) =>
            command === "SET" ? Promise.reject(new Error("OOM")) : Promise.resolve(0),
        },
        windowMs: 900_000,
      }),
    });
    expect((await send(deps)).status).toBe(200);
    expect(deps.ingest.ingestTraces).toHaveBeenCalledTimes(1);
  });

  it("should skip the address rate limit when the client address is unknown", async () => {
    const deps = createDeps();
    await otlpRoute(deps, "traces")(
      new Request("http://localhost/v1/traces", { method: "POST", body: "{}" }),
      { requestIP: () => null },
    );
    expect(deps.ipLimiter.consume).not.toHaveBeenCalled();
    expect(deps.ingest.ingestTraces).toHaveBeenCalledTimes(1);
  });

  it.each([
    { name: "a full queue", error: new IngestQueueFullError(), status: 429, retryAfter: "5" },
    {
      name: "an unsupported otlp encoding",
      error: new UnsupportedOtlpEncodingError("text/plain"),
      status: 415,
    },
    {
      name: "an unsupported content encoding",
      error: new UnsupportedContentEncodingError("br"),
      status: 415,
    },
    { name: "an oversized body", error: new BodyTooLargeError(1024), status: 413 },
    { name: "rows too large once decoded", error: new IngestRequestTooLargeError(), status: 413 },
    {
      name: "more records than a request may hold",
      error: new OversizedOtlpBodyError({ kind: "records", limit: 50_000 }),
      status: 413,
    },
    { name: "a malformed otlp body", error: new MalformedOtlpBodyError(), status: 400 },
    {
      name: "a corrupt compressed body",
      error: new MalformedContentEncodingError({}),
      status: 400,
    },
  ])("should answer $status for $name", async ({ error, status, retryAfter }) => {
    const response = await send(failingWith(error));
    expect(response.status).toBe(status);
    expect(response.headers.get("retry-after")).toBe(retryAfter ?? null);
    expect(await response.json()).toMatchObject({ statusCode: status });
  });

  it("should answer a retryable 503 without leaking why the queue is unavailable", async () => {
    const error = new IngestQueueUnavailableError({ cause: new Error("Connection closed") });
    const response = await send(failingWith(error));
    expect(response.status).toBe(503);
    expect(response.headers.get("retry-after")).toBe("5");
    expect(await response.json()).toEqual({ statusCode: 503, message: "Ingestion is unavailable" });
  });

  it("should ask a project over its quota to wait until its window resets", async () => {
    const response = await send(failingWith(new IngestProjectQuotaError(41_200)));
    expect(response.status).toBe(429);
    expect(response.headers.get("retry-after")).toBe("42");
    expect(await response.json()).toEqual({
      statusCode: 429,
      message: "Project ingestion quota exceeded",
    });
  });

  it("should let a browser read how long to wait", async () => {
    const response = await send(createDeps({ limiter: { consume: () => Promise.resolve(1000) } }), {
      headers: { origin: "https://shop.example" },
    });
    expect(response.headers.get("access-control-expose-headers")).toBe("retry-after");
  });

  it("should tell the client how many spans were rejected", async () => {
    const deps = createDeps({
      ingest: {
        ingestLogs: () => Promise.resolve({ rejectedLogRecords: 0 }),
        ingestTraces: () => Promise.resolve({ rejectedSpans: 2 }),
      },
    });
    const response = await send(deps, { headers: { "content-type": "application/json" } });
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ partialSuccess: { rejectedSpans: 2 } });
  });

  it("should tell the client how many log records were rejected", async () => {
    const deps = createDeps({
      ingest: {
        ingestLogs: vi.fn<RouteDeps["ingest"]["ingestLogs"]>(() =>
          Promise.resolve({ rejectedLogRecords: 3 }),
        ),
        ingestTraces: vi.fn<RouteDeps["ingest"]["ingestTraces"]>(() =>
          Promise.resolve({ rejectedSpans: 0 }),
        ),
      },
    });
    const response = await otlpRoute(deps, "logs")(
      new Request("http://localhost/v1/logs", { method: "POST", body: "{}" }),
      { requestIP: () => ({ address: "10.0.0.1", family: "IPv4", port: 1 }) },
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ partialSuccess: { rejectedLogRecords: 3 } });
    expect(deps.ingest.ingestTraces).not.toHaveBeenCalled();
  });

  it("should answer 500 without leaking an unexpected error", async () => {
    const response = await send(failingWith(new Error("password=hunter2")));
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ statusCode: 500, message: "Ingestion failed" });
  });
});
