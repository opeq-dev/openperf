import { afterAll, beforeAll, describe, expect, it, onTestFinished, vi } from "bun:test";
import { setTimeout } from "node:timers/promises";
import { runInNewContext } from "node:vm";

import {
  ATTR_HTTP_REQUEST_METHOD,
  ATTR_HTTP_ROUTE,
  ATTR_USER_ID,
  OPENPERF_ATTR,
} from "@openperf/shared/attributes";
import { logs, trace } from "@opentelemetry/api";

import { addBreadcrumb, captureException, getClient, setTag, setUser, startSpan } from "../core";
import { initServer } from "./init-server";
import { type OtlpReceiver, startOtlpReceiver } from "./libs/testing";

let receiver: OtlpReceiver;

const pickUser = (attributes: Record<string, unknown> = {}) => {
  return Object.fromEntries(Object.entries(attributes).filter(([key]) => key.startsWith("user.")));
};

describe("initServer", () => {
  beforeAll(async () => {
    receiver = await startOtlpReceiver();

    initServer({
      env: {},
      instrumentations: () => [],
      options: {
        dsn: receiver.dsn,
        environment: "test",
        release: "1.2.0",
      },
    });
  });

  afterAll(() => {
    receiver.close();
  });

  it("should ignore a second call quietly and keep the first client", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    onTestFinished(() => warn.mockRestore());
    const client = getClient();
    const listeners = process.listenerCount("uncaughtException");

    const created = initServer({
      env: {},
      instrumentations: () => [],
      options: { dsn: "http://opf_other@127.0.0.1:9/ingest" },
    });

    expect(created).toBeNull();
    expect(warn).not.toHaveBeenCalled();
    expect(getClient()).toBe(client);
    expect(process.listenerCount("uncaughtException")).toBe(listeners);
  });

  it("should export spans and errors that ingest reads with one error id across signals", async () => {
    const error = new Error("card declined");

    startSpan({ name: "charge", op: "function" }, () => {
      setUser({ id: "user-1" });
      setTag("plan", "pro");
      captureException(error);
      expect(() => {
        return startSpan({ name: "authorize" }, () => {
          throw error;
        });
      }).toThrow(error);
    });
    startSpan({ name: "refund" }, () => undefined);

    const { headers, logErrors, spanErrors, spans } = await receiver.readExport();
    const [logError] = logErrors;
    const [spanError] = spanErrors;

    expect(
      headers.every((requestHeaders) => requestHeaders.authorization === "Bearer opf_test"),
    ).toBe(true);
    expect(logError).toMatchObject({
      environment: "test",
      handled: true,
      message: "card declined",
      type: "Error",
      userId: "user-1",
    });
    expect(logError?.attributes[OPENPERF_ATTR.errorId]).toBeTruthy();
    expect(spanError?.attributes[OPENPERF_ATTR.errorId]).toBe(
      logError?.attributes[OPENPERF_ATTR.errorId],
    );
    expect(spans.find((span) => span.name === "charge")).toMatchObject({
      attributes: { plan: "pro" },
      op: "function",
      userId: "user-1",
    });
    expect(spans.find((span) => span.name === "authorize")).toMatchObject({
      status: "error",
      userId: "user-1",
    });
    expect(spans.find((span) => span.name === "refund")?.attributes).not.toHaveProperty(
      ATTR_USER_ID,
    );
  });

  it("should export an exception an instrumentation records on its span with the error id of its capture", async () => {
    const error = new TypeError("webhook rejected");

    trace
      .getTracer("@opentelemetry/instrumentation-http")
      .startActiveSpan("POST /hooks", (span) => {
        span.recordException(error);
        captureException(error);
        span.end();
      });

    const { logErrors, spanErrors } = await receiver.readExport();
    const spanError = spanErrors.find((item) => item.message === "webhook rejected");

    expect(spanError).toMatchObject({ type: "TypeError" });
    expect(spanError?.attributes[OPENPERF_ATTR.errorId]).toBe(
      logErrors.find((item) => item.message === "webhook rejected")?.attributes[
        OPENPERF_ATTR.errorId
      ],
    );
  });

  it("should fail the span when the callback returns a promise from another realm that rejects", async () => {
    const error = new Error("query failed");
    const promise: unknown = runInNewContext("Promise.reject(error)", { error });

    await expect(startSpan({ name: "query" }, () => promise)).rejects.toThrow(error);

    const { spans } = await receiver.readExport();

    expect(spans.find((span) => span.name === "query")).toMatchObject({ status: "error" });
  });

  it("should attach breadcrumbs from a trace only to its own errors and keep them off spans", async () => {
    addBreadcrumb({ category: "app", message: "started" });
    startSpan({ name: "list orders" }, () => {
      addBreadcrumb({ category: "db", message: "select orders" });
    });
    startSpan({ name: "create order" }, () => {
      addBreadcrumb({ category: "db", data: { rows: 1 }, message: "insert order" });
      captureException(new Error("order rejected"));
    });

    const { logErrors, spans } = await receiver.readExport();

    expect(
      logErrors.find((error) => error.message === "order rejected")?.breadcrumbs,
    ).toMatchObject([
      { category: "app", message: "started" },
      { category: "db", data: { rows: "1" }, level: "info", message: "insert order" },
    ]);
    expect(spans.find((span) => span.name === "create order")?.attributes).not.toHaveProperty(
      OPENPERF_ATTR.breadcrumbs,
    );
  });

  it("should drop breadcrumb data that is not a primitive and keep the other breadcrumbs", async () => {
    const response: Record<string, unknown> = { status: 200 };
    response.self = response;

    startSpan({ name: "sync invoices" }, () => {
      addBreadcrumb({ category: "app", message: "sync started" });
      Reflect.apply(addBreadcrumb, undefined, [
        { category: "http", data: { count: 10n, response, status_code: 200 } },
      ]);
      captureException(new Error("invoice sync failed"));
    });

    const { logErrors } = await receiver.readExport();

    expect(
      logErrors.find((error) => error.message === "invoice sync failed")?.breadcrumbs.slice(-2),
    ).toMatchObject([
      { category: "app", message: "sync started" },
      { category: "http", data: { status_code: "200" } },
    ]);
  });

  it("should name the transaction of an error after the route or the name of its root span", async () => {
    startSpan(
      {
        attributes: { [ATTR_HTTP_REQUEST_METHOD]: "GET", [ATTR_HTTP_ROUTE]: "/orders/:id" },
        name: "GET",
      },
      () => {
        startSpan({ name: "load order" }, () => captureException(new Error("order missing")));
      },
    );
    startSpan({ name: "nightly-report" }, () => captureException(new Error("report failed")));

    const { logErrors } = await receiver.readExport();

    expect(
      ["order missing", "report failed"].map((message) => {
        return logErrors.find((error) => error.message === message)?.transaction;
      }),
    ).toEqual(["GET /orders/:id", "nightly-report"]);
  });

  it("should export an error captured during a burst of app logs", async () => {
    const appLogger = logs.getLogger("app");

    Array.from({ length: 3000 }, (_, index) => appLogger.emit({ body: `request ${index}` }));
    captureException(new Error("sync failed during a log burst"));

    const { logErrors } = await receiver.readExport();

    expect(
      logErrors.find((error) => error.message === "sync failed during a log burst"),
    ).toBeDefined();
  });

  it("should replace the user of a trace as a whole on its errors and spans", async () => {
    onTestFinished(() => setUser(null));
    setUser({ email: "admin@corp.test", id: "admin" });

    startSpan({ name: "update profile" }, () => {
      startSpan({ name: "authenticate" }, () => {
        setUser({ id: "user-2" });
        captureException(new Error("profile is locked"));
      });
    });
    startSpan({ name: "sign out" }, () => {
      setUser(null);
      captureException(new Error("session expired"));
    });

    const { logErrors, spans } = await receiver.readExport();

    expect(
      [
        logErrors.find((error) => error.message === "profile is locked"),
        spans.find((span) => span.name === "update profile"),
        spans.find((span) => span.name === "authenticate"),
        logErrors.find((error) => error.message === "session expired"),
        spans.find((span) => span.name === "sign out"),
      ].map((item) => pickUser(item?.attributes)),
    ).toEqual([
      { [ATTR_USER_ID]: "user-2" },
      { [ATTR_USER_ID]: "user-2" },
      { [ATTR_USER_ID]: "user-2" },
      {},
      {},
    ]);
  });

  it("should keep a trace apart from user changes made outside it after it started", async () => {
    onTestFinished(() => setUser(null));

    const exporting = startSpan({ name: "export report" }, async () => {
      await setTimeout(10);
      captureException(new Error("export timed out"));
    });
    setUser({ id: "nightly-job" });
    await exporting;

    const { logErrors, spans } = await receiver.readExport();
    const error = logErrors.find((item) => item.message === "export timed out");
    const span = spans.find((item) => item.name === "export report");

    expect([error?.spanId, pickUser(error?.attributes), pickUser(span?.attributes)]).toEqual([
      span?.spanId,
      {},
      {},
    ]);
  });

  it("should keep a span's own attribute over a tag with the same key", async () => {
    startSpan({ attributes: { plan: "trial" }, name: "start trial" }, () => {
      setTag("plan", "pro");
      setTag("region", "eu");
    });

    const { spans } = await receiver.readExport();

    expect(spans.find((span) => span.name === "start trial")?.attributes).toMatchObject({
      plan: "trial",
      region: "eu",
    });
  });
});
