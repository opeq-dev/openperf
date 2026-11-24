import { afterEach, beforeEach, describe, expect, it, vi } from "bun:test";

import { ATTR_URL_FULL } from "@openperf/shared/attributes";

import { unwrapProperty } from "../../../core";
import { createTestClient, registerDom } from "../testing";
import { instrumentFetch } from "./instrument-fetch";

registerDom();

const appFetch = vi.fn<typeof fetch>();
const originalFetch = globalThis.fetch;

const readTraceparent = (call: number) => {
  return new Headers(appFetch.mock.calls[call]?.[1]?.headers).get("traceparent");
};

describe("instrumentFetch", () => {
  beforeEach(() => {
    appFetch.mockReset();
    globalThis.fetch = Object.assign(appFetch, { preconnect: originalFetch.preconnect });
  });

  afterEach(() => {
    unwrapProperty({ name: "fetch", target: globalThis });
    globalThis.fetch = originalFetch;
  });

  it("should send the traceparent to the listed targets only and keep the request headers", async () => {
    const { client } = createTestClient();
    appFetch.mockResolvedValue(new Response(null, { status: 200 }));
    instrumentFetch({ client, tracePropagationTargets: [/^https:\/\/api\.test\//u] });

    await fetch("https://api.test/orders", { headers: { accept: "application/json" } });
    await fetch("https://cdn.test/app.js");

    expect(readTraceparent(0)).toMatch(/^00-[\da-f]{32}-[\da-f]{16}-01$/u);
    expect(new Headers(appFetch.mock.calls[0]?.[1]?.headers).get("accept")).toBe(
      "application/json",
    );
    expect(readTraceparent(1)).toBeNull();
  });

  it("should export failed requests as error spans without exceptions", async () => {
    const { client, readExport } = createTestClient();
    appFetch
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockRejectedValueOnce(new TypeError("Failed to fetch"));
    instrumentFetch({ client, tracePropagationTargets: [] });

    await fetch("https://api.test/orders", { method: "post" });
    await expect(fetch("https://api.test/orders")).rejects.toThrow("Failed to fetch");
    const { spanErrors, spans } = await readExport();

    expect(spanErrors).toEqual([]);
    expect(
      spans.map((span) => [span.op, span.httpMethod, span.httpStatusCode, span.status]),
    ).toEqual([
      ["http.client", "POST", 503, "error"],
      ["http.client", "GET", null, "error"],
    ]);
  });

  it("should end aborted requests without marking them as failed", async () => {
    const { client, readExport } = createTestClient();
    appFetch.mockRejectedValueOnce(new DOMException("The operation was aborted.", "AbortError"));
    instrumentFetch({ client, tracePropagationTargets: [] });

    await expect(fetch("/search?q=a")).rejects.toThrow("aborted");
    client.captureException(new Error("search failed"), { handled: true });
    const { logErrors, spans } = await readExport();

    expect(spans.map((span) => span.status)).toEqual(["unset"]);
    expect(logErrors[0]?.breadcrumbs).toMatchObject([{ category: "fetch", level: "info" }]);
  });

  it("should link the request breadcrumb to its span when the trace is sampled", async () => {
    const { client, readExport } = createTestClient();
    appFetch.mockResolvedValueOnce(new Response(null, { status: 200 }));
    instrumentFetch({ client, tracePropagationTargets: [] });

    await fetch("https://api.test/orders?page=2");
    client.captureException(new Error("render failed"), { handled: true });
    const { logErrors, spans } = await readExport();

    const { duration_ms: durationMs, ...request } = logErrors[0]?.breadcrumbs[0]?.data ?? {};

    expect(Number(durationMs)).toBeGreaterThanOrEqual(0);
    expect(request).toEqual({
      method: "GET",
      span_id: spans[0]?.spanId ?? "",
      status_code: "200",
      trace_id: spans[0]?.traceId ?? "",
      url: "https://api.test/orders",
    });
  });

  it("should leave the trace out of the request breadcrumb when the trace is not sampled", async () => {
    const { client, readExport } = createTestClient(0);
    appFetch.mockResolvedValueOnce(new Response(null, { status: 200 }));
    instrumentFetch({ client, tracePropagationTargets: [] });

    await fetch("https://api.test/orders");
    client.captureException(new Error("render failed"), { handled: true });
    const { logErrors } = await readExport();

    expect(Object.keys(logErrors[0]?.breadcrumbs[0]?.data ?? {}).toSorted()).toEqual([
      "duration_ms",
      "method",
      "status_code",
      "url",
    ]);
  });

  it("should resolve relative URLs against the document base URL", async () => {
    const { client, readExport } = createTestClient();
    const base = document.createElement("base");
    base.href = "https://cdn.test/assets/";
    document.head.append(base);
    appFetch.mockResolvedValue(new Response(null, { status: 200 }));
    instrumentFetch({ client, tracePropagationTargets: [] });

    await fetch("data.json");
    base.remove();
    const { spans } = await readExport();

    expect(spans[0]?.attributes[ATTR_URL_FULL]).toBe("https://cdn.test/assets/data.json");
  });

  it("should pass a request that is not over HTTP to the app fetch untraced", async () => {
    const { client, readExport } = createTestClient();
    appFetch.mockResolvedValue(new Response("hi"));
    instrumentFetch({ client, tracePropagationTargets: [/./u] });

    await fetch("data:text/plain,hi");
    const { spans } = await readExport();

    expect(appFetch.mock.calls).toEqual([["data:text/plain,hi", undefined]]);
    expect(spans).toEqual([]);
  });
});
