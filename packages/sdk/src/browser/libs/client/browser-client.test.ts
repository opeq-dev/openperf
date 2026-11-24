import { afterEach, beforeEach, describe, expect, it, setSystemTime, vi } from "bun:test";

import { ATTR_URL_PATH, OPENPERF_ATTR } from "@openperf/shared/attributes";

import type { CapturedError } from "../../types";
import { createTestClient, registerDom } from "../testing";
import { getNowMs } from "../time";
import { BrowserClient } from "./browser-client";

registerDom();

describe("BrowserClient", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    setSystemTime();
    vi.useRealTimers();
  });

  it("should export spans and errors that ingest reads as browser telemetry", async () => {
    const { client, readExport } = createTestClient();
    const error = new Error("card declined");

    client.setUser({ id: "user-1" });
    client.startSpan({ name: "checkout", op: "function" }, () => {
      client.setTag("plan", "pro");
      client.captureException(error, { handled: true });
      expect(() => {
        return client.startSpan({ name: "pay" }, () => {
          throw error;
        });
      }).toThrow(error);
    });
    const { logErrors, spanErrors, spans } = await readExport();
    const checkout = spans.find((span) => span.name === "checkout");
    const [logError] = logErrors;

    expect(checkout).toMatchObject({
      attributes: { plan: "pro" },
      environment: "test",
      op: "function",
      platform: "browser",
      userId: "user-1",
    });
    expect(spans.find((span) => span.name === "pay")).toMatchObject({
      parentSpanId: checkout?.spanId,
      status: "error",
    });
    expect(logError).toMatchObject({
      handled: true,
      message: "card declined",
      platform: "browser",
      spanId: checkout?.spanId,
      traceId: checkout?.traceId,
    });
    expect(spanErrors[0]?.attributes[OPENPERF_ATTR.errorId]).toBe(
      logError?.attributes[OPENPERF_ATTR.errorId],
    );
  });

  it("should export errors without spans when the trace is not sampled", async () => {
    const { client, readExport } = createTestClient(0);

    client.startSpan({ name: "checkout" }, () => {
      client.captureException(new Error("card declined"), { handled: false });
    });
    const { logErrors, spans } = await readExport();

    expect(spans).toHaveLength(0);
    expect(logErrors[0]).toMatchObject({ handled: false, level: "fatal" });
    expect(logErrors[0]?.traceId).toBeTruthy();
  });

  it("should end the open transaction and parent later spans to the new one when another starts", async () => {
    const { client, readExport } = createTestClient();
    const startTransaction = (path: string) => {
      return client.startTransaction({
        attributes: { [ATTR_URL_PATH]: path, [OPENPERF_ATTR.op]: "navigation" },
        name: path,
        startTimeMs: getNowMs(),
      });
    };

    startTransaction("/cart");
    const orders = startTransaction("/orders/1234");
    client.startSpan({ name: "render" }, () => undefined);
    client.captureException(new Error("render failed"), { handled: true });
    orders.end();
    const { logErrors, spans } = await readExport();
    const navigations = spans.filter((span) => span.op === "navigation");

    expect(navigations.map((span) => span.transaction)).toEqual(["/cart", "/orders/:id"]);
    expect(spans.find((span) => span.name === "render")?.parentSpanId).toBe(navigations[1]?.spanId);
    expect(logErrors[0]).toMatchObject({
      traceId: navigations[1]?.traceId,
      transaction: "/",
    });
  });

  it("should end a transaction that is still loading when the page hides, mark it as cancelled and send it with its spans", async () => {
    const { client, readExport, requests } = createTestClient();
    const transaction = client.startTransaction({
      attributes: { [OPENPERF_ATTR.op]: "pageload" },
      name: "/checkout",
      startTimeMs: getNowMs(),
    });
    transaction.startActivity();
    client.startSpan({ name: "hydrate" }, () => undefined);
    vi.advanceTimersByTime(3000);
    await Promise.resolve();

    client.flushOnPageHide();
    vi.advanceTimersByTime(0);
    await Promise.resolve();
    const sent = requests.length;

    const { spans } = await readExport();
    const pageload = spans.find((span) => span.op === "pageload");

    expect(sent).toBeGreaterThan(0);
    expect(pageload).toMatchObject({
      attributes: { [OPENPERF_ATTR.cancellationReason]: "document.hidden" },
      durationNs: 3000 * 1_000_000,
      isTransaction: true,
    });
    expect(spans.find((span) => span.name === "hydrate")?.parentSpanId).toBe(pageload?.spanId);
  });

  it("should keep a transaction that finished loading as it is when the page hides", async () => {
    const { client, readExport } = createTestClient();
    const transaction = client.startTransaction({
      attributes: { [OPENPERF_ATTR.op]: "pageload" },
      name: "/checkout",
      startTimeMs: getNowMs(),
    });
    const finishLoading = transaction.startActivity();
    vi.advanceTimersByTime(400);
    await Promise.resolve();
    finishLoading();

    client.flushOnPageHide();
    const { spans } = await readExport();

    expect(
      spans.map((span) => [
        span.op,
        span.durationNs,
        span.attributes[OPENPERF_ATTR.cancellationReason],
      ]),
    ).toEqual([["pageload", 400 * 1_000_000, undefined]]);
  });

  it("should send the same error once a minute when it repeats", async () => {
    const { client, readExport } = createTestClient();
    const renderError = new Error("render failed");
    const captureRenderError = () => {
      Array.from({ length: 1000 }, () => client.captureException(renderError, { handled: false }));
    };

    captureRenderError();
    vi.advanceTimersByTime(59_999);
    await Promise.resolve();
    captureRenderError();
    vi.advanceTimersByTime(1);
    await Promise.resolve();
    captureRenderError();
    const { logErrors } = await readExport();

    expect(logErrors.map((error) => error.message)).toEqual(["render failed", "render failed"]);
  });

  it("should send at most 100 errors a minute", async () => {
    const { client, readExport } = createTestClient();
    const captureErrors = (prefix: string) => {
      Array.from({ length: 150 }, (_, index) => {
        return client.captureException(new Error(`${prefix} ${index}`), { handled: true });
      });
    };

    captureErrors("first minute");
    vi.advanceTimersByTime(60_000);
    await Promise.resolve();
    captureErrors("second minute");
    const { logErrors } = await readExport();

    expect(logErrors).toHaveLength(200);
    expect(logErrors.at(-1)?.message).toBe("second minute 99");
  });

  it("should attach the recorded breadcrumbs to an error", async () => {
    const { client, readExport } = createTestClient();

    client.addBreadcrumb({ category: "ui.click", message: "button#pay" });
    client.addBreadcrumb({ category: "fetch", data: { status_code: 502 }, level: "error" });
    client.captureException(new Error("payment failed"), { handled: true });
    const { logErrors } = await readExport();

    expect(logErrors[0]?.breadcrumbs).toMatchObject([
      { category: "ui.click", data: {}, level: "info", message: "button#pay" },
      { category: "fetch", data: { status_code: "502" }, level: "error", message: null },
    ]);
  });

  it("should drop values that are not primitives and still send the error", async () => {
    const { client, readExport } = createTestClient();
    const javaScriptClient: {
      addBreadcrumb(breadcrumb: object): void;
      setTag(key: string, value: unknown): void;
    } = client;
    const response: Record<string, unknown> = { status: 200 };
    response.self = response;

    client.setTag("plan", "pro");
    javaScriptClient.setTag("organizationId", 10n);
    javaScriptClient.addBreadcrumb({ category: "fetch", data: { response, status_code: 200 } });
    client.captureException(new Error("payment failed"), { handled: true });
    const { logErrors } = await readExport();

    expect(logErrors[0]?.attributes).toMatchObject({ plan: "pro" });
    expect(logErrors[0]?.attributes).not.toHaveProperty("organizationId");
    expect(logErrors[0]?.breadcrumbs).toMatchObject([
      { category: "fetch", data: { status_code: "200" } },
    ]);
  });

  it("should leave the time the system slept out of a span that stays open across it", async () => {
    const { client, readExport } = createTestClient();

    client.startSpan({ name: "load cart" }, () => {
      setSystemTime(Date.now() + 8 * 3_600_000);
    });
    const { spans } = await readExport();

    expect(spans.find((span) => span.name === "load cart")?.durationNs).toBe(0);
  });

  it("should send neither the error nor the span exception of an ignored error", async () => {
    const { client, readExport } = createTestClient(1, { ignoreErrors: ["card declined"] });
    const error = new Error("card declined");

    client.captureException(error, { handled: true });
    expect(() => {
      return client.startSpan({ name: "pay" }, () => {
        throw error;
      });
    }).toThrow(error);
    const { logErrors, spanErrors, spans } = await readExport();

    expect(logErrors).toEqual([]);
    expect(spanErrors).toEqual([]);
    expect(spans.map((span) => [span.name, span.status])).toEqual([["pay", "error"]]);
  });

  it("should ask beforeSend once about an error that fails a span and is then captured", async () => {
    const beforeSend = vi.fn<(captured: CapturedError) => CapturedError>((captured) => {
      return { ...captured, message: "payment failed" };
    });
    const { client, readExport } = createTestClient(1, { beforeSend });
    const error = new Error("card 4242 declined");

    expect(() => {
      return client.startSpan({ name: "pay" }, () => {
        throw error;
      });
    }).toThrow(error);
    client.captureException(error, { handled: false });
    const { logErrors, spanErrors } = await readExport();

    expect(beforeSend).toHaveBeenCalledOnce();
    expect([...logErrors, ...spanErrors].map((item) => item.message)).toEqual([
      "payment failed",
      "payment failed",
    ]);
  });

  it("should ask beforeSend once about an error it drops from a span and from a capture", async () => {
    const beforeSend = vi.fn<(captured: CapturedError) => null>(() => null);
    const { client, readExport } = createTestClient(1, { beforeSend });
    const error = new Error("card 4242 declined");

    expect(() => {
      return client.startSpan({ name: "pay" }, () => {
        throw error;
      });
    }).toThrow(error);
    client.captureException(error, { handled: false });
    const { logErrors, spanErrors } = await readExport();

    expect(beforeSend).toHaveBeenCalledOnce();
    expect([...logErrors, ...spanErrors]).toEqual([]);
  });

  it("should keep replay and OTLP pauses separate when either endpoint answers 429", async () => {
    const requests: string[] = [];
    let rateLimitedPath = "/v1/traces";
    const client = new BrowserClient({
      errorCapture: {},
      fetch: (url) => {
        requests.push(url);
        const isLimited = url.endsWith(rateLimitedPath);
        return Promise.resolve(
          new Response(null, {
            headers: isLimited ? { "retry-after": "30" } : {},
            status: isLimited ? 429 : 204,
          }),
        );
      },
      options: {
        endpoint: "https://ingest.test",
        environment: "test",
        release: "1.2.0",
        token: "opf_test",
        tracesSampleRate: 1,
      },
      sessionId: undefined,
    });
    const segment = {
      events: [{ data: { href: "https://app.test/" }, timestamp: 1000, type: 4 }],
      header: {
        activeMs: 0,
        clicks: 0,
        endedAt: 2000,
        errors: 0,
        segment: 0,
        sessionId: "a".repeat(32),
        startedAt: 1000,
        url: "https://app.test/",
        viewport: { height: 800, width: 1280 },
      },
      keepalive: false,
    };

    client.startSpan({ name: "checkout" }, () => undefined);
    await client.flush();

    await expect(client.replayTransport.send(segment)).resolves.toEqual({ status: "sent" });

    vi.advanceTimersByTime(30_000);
    rateLimitedPath = "/v1/replays";

    await expect(client.replayTransport.send(segment)).resolves.toEqual({
      retryAfterMs: 30_000,
      status: "failed",
    });

    client.captureException(new Error("payment failed"), { handled: true });
    await client.flush();

    expect(requests).toEqual([
      "https://ingest.test/v1/traces",
      "https://ingest.test/v1/replays",
      "https://ingest.test/v1/replays",
      "https://ingest.test/v1/logs",
    ]);
  });
});
