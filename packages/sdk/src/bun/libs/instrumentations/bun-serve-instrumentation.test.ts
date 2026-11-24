import { afterAll, beforeAll, describe, expect, it, onTestFinished } from "bun:test";
import { createServer } from "node:http";
import { setTimeout } from "node:timers/promises";

import { captureException } from "../../../core";
import { initServer } from "../../../server";
import { listenLocally, type OtlpReceiver, startOtlpReceiver } from "../../../server/libs/testing";
import type { BunServer, ServeOptions } from "../../types";
import { getBun } from "../runtime";
import { BunServeInstrumentation } from "./bun-serve-instrumentation";

const TRACE_ID = "0af7651916cd43dd8448eb211c80319c";
const PARENT_SPAN_ID = "b7ad6b7169203331";

const STREAM_DELAY_MS = 20;

const nativeServe = getBun().serve;

let instrumentation: BunServeInstrumentation;
let receiver: OtlpReceiver;

const createEvents = () => {
  return new Response(
    new ReadableStream({
      async pull(controller) {
        await setTimeout(STREAM_DELAY_MS);
        controller.close();
      },
      start(controller) {
        controller.enqueue(new TextEncoder().encode("data: 1\n\n"));
      },
    }),
    { headers: { "content-type": "text/event-stream" } },
  );
};

const serve = (options: ServeOptions): BunServer => {
  const server = getBun().serve({ port: 0, ...options });
  onTestFinished(() => server.stop(true));
  return server;
};

describe("BunServeInstrumentation", () => {
  beforeAll(async () => {
    receiver = await startOtlpReceiver();
    instrumentation = new BunServeInstrumentation();

    initServer({
      env: {},
      instrumentations: () => [instrumentation],
      options: { dsn: receiver.dsn },
    });
  });

  afterAll(() => {
    receiver.close();
  });

  it("should continue the incoming trace and name the span after the route", async () => {
    const server = serve({
      routes: {
        "/users/:id": { GET: () => new Response("user") },
      },
    });

    await fetch(new URL("/users/42?tab=orders", server.url), {
      headers: { traceparent: `00-${TRACE_ID}-${PARENT_SPAN_ID}-01` },
    });

    expect(await receiver.findSpan("/users/42")).toMatchObject({
      httpRoute: "/users/:id",
      httpStatusCode: 200,
      kind: "server",
      name: "GET /users/:id",
      op: "http.server",
      parentSpanId: PARENT_SPAN_ID,
      status: "unset",
      traceId: TRACE_ID,
      transaction: "GET /users/:id",
    });
  });

  it("should call the fetch handler with the server as this when no route matches", async () => {
    const server = serve({
      fetch(this: unknown) {
        return new Response(String(this === server));
      },
    });

    const body = await (await fetch(new URL("/anything", server.url))).text();

    expect(body).toBe("true");
    expect(await receiver.findSpan("/anything")).toMatchObject({
      httpRoute: null,
      name: "GET",
    });
  });

  it("should trace a request dispatched with server.fetch and keep the server as this", async () => {
    const server = serve({
      fetch(this: unknown) {
        return new Response(String(this === server));
      },
    });

    const body = await (await server.fetch(new Request(new URL("/dispatched", server.url)))).text();

    expect(body).toBe("true");
    expect(await receiver.findSpan("/dispatched")).toMatchObject({
      kind: "server",
      name: "GET",
    });
  });

  it("should serve through the fetch handler when routes is an array like in a Hono app", async () => {
    const server = serve({
      fetch: () => new Response("hono"),
      routes: [{ handler: () => new Response("route"), method: "GET", path: "/hono" }],
    });

    const body = await (await fetch(new URL("/hono", server.url))).text();

    expect(body).toBe("hono");
    expect(await receiver.findSpan("/hono")).toMatchObject({
      httpRoute: null,
      name: "GET",
    });
  });

  it("should end an event stream span when the stream ends", async () => {
    const server = serve({ routes: { "/events": () => createEvents() } });

    const body = await fetch(new URL("/events", server.url)).then((response) => response.text());

    expect(body).toBe("data: 1\n\n");
    expect((await receiver.findSpan("/events"))?.durationNs).toBeGreaterThanOrEqual(
      STREAM_DELAY_MS * 1_000_000,
    );
  });

  it("should end an event stream span when the client disconnects", async () => {
    const server = serve({
      routes: {
        "/events/live": () => {
          return new Response(
            new ReadableStream({
              start(controller) {
                controller.enqueue(new TextEncoder().encode("data: 1\n\n"));
              },
            }),
            { headers: { "content-type": "text/event-stream" } },
          );
        },
      },
    });
    const disconnect = new AbortController();

    const response = await fetch(new URL("/events/live", server.url), {
      signal: disconnect.signal,
    });
    await response.body?.getReader().read();
    disconnect.abort();

    let span = await receiver.findSpan("/events/live");
    while (!span) {
      await Bun.sleep(20);
      span = await receiver.findSpan("/events/live");
    }

    expect(span).toMatchObject({ status: "unset" });
  });

  it("should serve static routes as they are", async () => {
    const server = serve({ routes: { "/health": new Response("ok") } });

    const body = await (await fetch(new URL("/health", server.url))).text();

    expect(body).toBe("ok");
  });

  it("should fail the span when the response is a server error", async () => {
    const server = serve({ fetch: () => new Response(null, { status: 503 }) });

    await fetch(new URL("/unavailable", server.url));

    expect(await receiver.findSpan("/unavailable")).toMatchObject({
      attributes: { "error.type": "503" },
      httpStatusCode: 503,
      status: "error",
    });
  });

  it("should record an unhandled error and leave the response to the error handler", async () => {
    const error = new Error("database is down");
    const server = serve({
      error: () => new Response("custom", { status: 500 }),
      routes: {
        "/orders": async () => {
          await Promise.resolve();
          throw error;
        },
      },
    });

    const response = await fetch(new URL("/orders", server.url));

    const { spanErrors, spans } = await receiver.readExport();
    const span = spans.find((item) => item.urlPath === "/orders");

    expect(await response.text()).toBe("custom");
    expect(span).toMatchObject({ status: "error" });
    expect(spanErrors.find((item) => item.spanId === span?.spanId)).toMatchObject({
      handled: false,
      message: "database is down",
    });
  });

  it("should run the error handler inside the request span and record its response status", async () => {
    const server = serve({
      error: () => {
        captureException(new Error("reported by the error handler"));
        return new Response("unavailable", { status: 503 });
      },
      routes: {
        "/payments": () => {
          throw new Error("gateway timeout");
        },
      },
    });

    const response = await fetch(new URL("/payments", server.url));

    const { logErrors, spans } = await receiver.readExport();
    const span = spans.find((item) => item.urlPath === "/payments");

    expect(response.status).toBe(503);
    expect(span).toMatchObject({ httpStatusCode: 503, status: "error" });
    expect(
      logErrors.find((error) => error.message === "reported by the error handler"),
    ).toMatchObject({ spanId: span?.spanId, traceId: span?.traceId });
  });

  it("should end the span of every request that fails with the same error", async () => {
    const outage = setTimeout(50).then(() => {
      throw new Error("pool exhausted");
    });
    const server = serve({
      error: () => new Response("unavailable", { status: 503 }),
      routes: { "/shared/:id": () => outage },
    });

    await Promise.all([1, 2, 3].map((id) => fetch(new URL(`/shared/${id}`, server.url))));

    const { spans } = await receiver.readExport();

    expect(
      spans
        .filter((span) => span.urlPath?.startsWith("/shared/"))
        .map((span) => span.httpStatusCode),
    ).toEqual([503, 503, 503]);
  });

  it("should fail the span of a request dispatched with server.fetch when the handler throws", async () => {
    const server = serve({
      error: () => new Response("custom", { status: 500 }),
      fetch: () => {
        throw new Error("dispatch failed");
      },
    });

    await expect(server.fetch(new Request(new URL("/dispatch", server.url)))).rejects.toThrow(
      "dispatch failed",
    );

    const { spanErrors, spans } = await receiver.readExport();
    const span = spans.find((item) => item.urlPath === "/dispatch");

    expect(span).toMatchObject({ status: "error" });
    expect(spanErrors.find((item) => item.spanId === span?.spanId)).toMatchObject({
      message: "dispatch failed",
    });
  });

  it("should record the status of a response the error handler resolves later", async () => {
    const server = serve({
      error: async () => {
        await Promise.resolve();
        return new Response("bad gateway", { status: 502 });
      },
      routes: {
        "/invoices": () => {
          throw new Error("upstream failed");
        },
      },
    });

    const response = await fetch(new URL("/invoices", server.url));

    expect(response.status).toBe(502);
    expect(await receiver.findSpan("/invoices")).toMatchObject({
      httpStatusCode: 502,
      status: "error",
    });
  });

  it("should fail the span and leave the response to the error handler when a route throws a primitive", async () => {
    const server = serve({
      error: () => new Response("custom", { status: 500 }),
      routes: {
        "/primitive": () => {
          throw "not an error" as unknown;
        },
      },
    });

    const response = await fetch(new URL("/primitive", server.url));

    expect(await response.text()).toBe("custom");
    expect(await receiver.findSpan("/primitive")).toMatchObject({ status: "error" });
  });

  it("should serve static responses inside a method map as they are", async () => {
    const server = serve({
      routes: { "/status": { GET: new Response("static"), POST: () => new Response("posted") } },
    });

    const [read, write] = await Promise.all(
      ["GET", "POST"].map(async (method) => {
        return await (await fetch(new URL("/status", server.url), { method })).text();
      }),
    );

    expect([read, write]).toEqual(["static", "posted"]);
  });

  it("should trace handlers passed to reload", async () => {
    const server = serve({ fetch: () => new Response("before") });

    server.reload({ routes: { "/reloaded": () => new Response("after") } });
    const body = await (await fetch(new URL("/reloaded", server.url))).text();

    expect(body).toBe("after");
    expect(await receiver.findSpan("/reloaded")).toMatchObject({
      httpRoute: "/reloaded",
    });
  });

  it("should leave node:http servers to the http instrumentation", async () => {
    const server = createServer((_request, response) => response.end("node"));
    onTestFinished(() => {
      server.close();
    });

    const body = await (await fetch(new URL("/node", await listenLocally(server)))).text();

    expect(body).toBe("node");
    expect(await receiver.findSpan("/node")).toBeUndefined();
  });

  it("should wrap Bun.serve once when enabled again", () => {
    const wrapped = getBun().serve;

    instrumentation.enable();

    expect(getBun().serve).toBe(wrapped);
  });

  it("should restore the native Bun.serve once when disabled twice", () => {
    onTestFinished(() => instrumentation.enable());

    instrumentation.disable();
    instrumentation.disable();

    expect(getBun().serve).toBe(nativeServe);
  });
});
