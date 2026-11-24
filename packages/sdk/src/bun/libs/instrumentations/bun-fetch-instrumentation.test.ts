import { afterAll, beforeAll, describe, expect, it, onTestFinished } from "bun:test";

import { context } from "@opentelemetry/api";
import { suppressTracing } from "@opentelemetry/core";

import { startSpan } from "../../../core";
import { initServer } from "../../../server";
import { type OtlpReceiver, startOtlpReceiver } from "../../../server/libs/testing";
import type { BunServer } from "../../types";
import { getBun } from "../runtime";
import { BunFetchInstrumentation } from "./bun-fetch-instrumentation";

const nativeFetch = globalThis.fetch;

let instrumentation: BunFetchInstrumentation;
let receiver: OtlpReceiver;
let target: BunServer;

const readHeaders = (response: Response) => Object.fromEntries(response.headers);

describe("BunFetchInstrumentation", () => {
  beforeAll(async () => {
    receiver = await startOtlpReceiver();
    target = getBun().serve({
      fetch: (request) => {
        return new URL(request.url).pathname === "/missing"
          ? new Response(null, { status: 404 })
          : new Response(request.body, { headers: request.headers });
      },
      port: 0,
    });
    instrumentation = new BunFetchInstrumentation();

    initServer({
      env: {},
      instrumentations: () => [instrumentation],
      options: { dsn: receiver.dsn },
    });
  });

  afterAll(async () => {
    await target.stop(true);
    receiver.close();
  });

  it("should send a client span and a traceparent that continues the active trace", async () => {
    const headers = await startSpan({ name: "checkout" }, async () => {
      return readHeaders(
        await fetch(new URL("/orders?id=1", target.url), {
          headers: { "x-request": "1" },
          method: "POST",
        }),
      );
    });

    const { spans } = await receiver.readExport();
    const parent = spans.find((span) => span.name === "checkout");
    const client = spans.find((span) => span.name === "POST");

    expect(client).toMatchObject({
      httpMethod: "POST",
      httpStatusCode: 200,
      kind: "client",
      op: "http.client",
      parentSpanId: parent?.spanId,
      status: "unset",
      traceId: parent?.traceId,
    });
    expect(client?.attributes).toMatchObject({
      "server.address": "localhost",
      "url.full": new URL("/orders?id=1", target.url).href,
      "url.query": "id=1",
    });
    expect(headers).toMatchObject({
      traceparent: `00-${client?.traceId}-${client?.spanId}-01`,
      "x-request": "1",
    });
  });

  it("should keep the headers of a Request", async () => {
    const headers = readHeaders(
      await fetch(new Request(new URL("/profile", target.url), { headers: { "x-request": "2" } })),
    );

    const client = await receiver.findSpan("/profile");

    expect(headers).toMatchObject({ "x-request": "2" });
    expect(headers.traceparent).toContain(client?.spanId);
  });

  it("should keep the method, body and headers of a Request passed as init like in a proxy", async () => {
    const proxy = getBun().serve({
      fetch: (request) => fetch(new URL("/proxied", target.url), request),
      port: 0,
    });
    onTestFinished(() => proxy.stop(true));

    const response = await fetch(new URL("/orders", proxy.url), {
      body: "payload",
      headers: { "x-request": "3" },
      method: "POST",
    });

    const client = await receiver.findSpan("/proxied");

    expect(await response.text()).toBe("payload");
    expect(readHeaders(response)).toMatchObject({ "x-request": "3" });
    expect(response.headers.get("traceparent")).toContain(client?.spanId ?? "");
    expect(client).toMatchObject({ httpMethod: "POST" });
  });

  it("should reject like the native fetch when a Request passed as init has a read body", async () => {
    const request = new Request(new URL("/orders", target.url), {
      body: "payload",
      method: "POST",
    });
    await request.text();

    await expect(fetch(new URL("/proxied", target.url), request)).rejects.toThrow(
      "Body object should not be disturbed or locked",
    );
  });

  it("should fail the span when the server answers with a client error", async () => {
    await fetch(new URL("/missing", target.url));

    expect(await receiver.findSpan("/missing")).toMatchObject({
      attributes: { "error.type": "404" },
      httpStatusCode: 404,
      status: "error",
    });
  });

  it("should fail the span and rethrow when the request does not reach the server", async () => {
    const closed = getBun().serve({ fetch: () => new Response(null), port: 0 });
    const url = new URL("/closed", closed.url);
    await closed.stop(true);

    await expect(fetch(url)).rejects.toBeInstanceOf(TypeError);

    const { spanErrors, spans } = await receiver.readExport();
    const client = spans.find((span) => span.urlPath === "/closed");

    expect(client).toMatchObject({ status: "error" });
    expect(spanErrors.find((error) => error.spanId === client?.spanId)).toBeDefined();
  });

  it("should not trace a request made while tracing is suppressed", async () => {
    const response = await context.with(suppressTracing(context.active()), () => {
      return fetch(new URL("/suppressed", target.url));
    });

    expect(response.status).toBe(200);
    expect(await receiver.findSpan("/suppressed")).toBeUndefined();
  });

  it("should reject like the native fetch when a header is invalid", async () => {
    await expect(
      fetch(new URL("/invalid", target.url), { headers: { "bad header": "x" } }),
    ).rejects.toThrow("Invalid header name: 'bad header'");
  });

  it("should keep the properties of the original fetch when it wraps fetch", () => {
    expect(Reflect.get(fetch, "preconnect")).toEqual(expect.any(Function));
  });

  it("should wrap fetch once when enabled again", () => {
    const wrapped = globalThis.fetch;

    instrumentation.enable();

    expect(globalThis.fetch).toBe(wrapped);
  });

  it("should restore the native fetch once when disabled twice", () => {
    onTestFinished(() => instrumentation.enable());

    instrumentation.disable();
    instrumentation.disable();

    expect(globalThis.fetch).toBe(nativeFetch);
  });
});
