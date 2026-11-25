import { describe, expect, it } from "bun:test";

import {
  ATTR_DEPLOYMENT_ENVIRONMENT_NAME,
  ATTR_EXCEPTION_MESSAGE,
  ATTR_EXCEPTION_TYPE,
  ATTR_HTTP_REQUEST_METHOD,
  ATTR_HTTP_ROUTE,
  ATTR_SERVICE_NAME,
  ATTR_SERVICE_VERSION,
  ATTR_TELEMETRY_SDK_LANGUAGE,
  ATTR_URL_PATH,
  OPENPERF_ATTR,
  TELEMETRY_SDK_LANGUAGE_VALUE_WEBJS,
} from "@openperf/shared/attributes";
import { context, SeverityNumber, trace } from "@opentelemetry/api";

import { buildLogsFixture } from "../../libs/testing";
import type { IExportLogsServiceRequest } from "../../wire";
import { DEFAULT_OTLP_LIMITS } from "../codec/constants";
import { decodeOtlpBody } from "../codec/decode-otlp-body";
import { normalizeLogs } from "./normalize-logs";

const normalizeFixture = async (
  params: Parameters<typeof buildLogsFixture>[0],
  encoding: "json" | "protobuf" = "protobuf",
) => {
  const fixture = await buildLogsFixture(params);
  return normalizeLogs(
    decodeOtlpBody({
      body: fixture[encoding],
      contentType: encoding === "json" ? "application/json" : "application/x-protobuf",
      limits: DEFAULT_OTLP_LIMITS,
      signal: "logs",
    }),
  );
};

const backendResource = {
  [ATTR_SERVICE_NAME]: "checkout",
  [ATTR_SERVICE_VERSION]: "1.4.0",
  [ATTR_DEPLOYMENT_ENVIRONMENT_NAME]: "production",
};

const click = (second: number) => ({
  timestamp: new Date(Date.UTC(2026, 0, 1, 0, 0, second)).toISOString(),
  category: "ui.click",
  message: `click ${second}`,
});

describe("normalizeLogs", () => {
  it("should carry the resource fields onto a log without errors", async () => {
    const { logs, errors } = await normalizeFixture({
      resource: backendResource,
      record: (logger) => {
        logger.emit({ severityNumber: SeverityNumber.ERROR2, body: "payment declined" });
      },
    });
    expect(errors).toEqual([]);
    expect(logs).toEqual([
      expect.objectContaining({
        body: "payment declined",
        environment: "production",
        scopeName: "fixture",
      }),
    ]);
  });

  it("should cut a log body at the longest length a record keeps", async () => {
    const { logs } = await normalizeFixture({
      resource: backendResource,
      record: (logger) => {
        logger.emit({ severityNumber: SeverityNumber.INFO, body: "a".repeat(40_000) });
      },
    });

    expect(logs[0]?.body).toHaveLength(32_768);
  });

  it("should lift a log record carrying an exception into an error", async () => {
    const { logs, errors } = await normalizeFixture(
      {
        resource: backendResource,
        record: (logger) => {
          logger.emit({
            severityNumber: SeverityNumber.INFO,
            body: "request failed",
            attributes: {
              [ATTR_EXCEPTION_TYPE]: "ValidationError",
              [ATTR_HTTP_ROUTE]: "/signup",
              "exception.message": "email is required",
            },
          });
        },
      },
      "json",
    );
    expect(logs).toHaveLength(1);
    expect(errors).toEqual([
      expect.objectContaining({
        type: "ValidationError",
        message: "email is required",
        level: "warn",
        transaction: "/signup",
        culprit: "/signup",
      }),
    ]);
  });

  it("should produce the same rows from the JSON and protobuf encodings", async () => {
    const fixture = await buildLogsFixture({
      resource: backendResource,
      record: (logger) => {
        logger.emit({
          severityNumber: SeverityNumber.ERROR,
          body: { reason: "declined", attempts: [1, 2] },
          attributes: {
            [ATTR_EXCEPTION_TYPE]: "PaymentError",
            [ATTR_EXCEPTION_MESSAGE]: "card declined",
            "url.full": "https://user:secret@shop.test/pay?token=abc&page=2",
            "retry.count": 3,
            "cache.hit": false,
            "latency.ratio": 0.25,
            tags: ["a", "b"],
          },
        });
      },
    });
    const [fromJson, fromProtobuf] = [
      { body: fixture.json, contentType: "application/json" },
      { body: fixture.protobuf, contentType: "application/x-protobuf" },
    ].map((encoded) =>
      normalizeLogs(decodeOtlpBody({ ...encoded, limits: DEFAULT_OTLP_LIMITS, signal: "logs" }), {
        createId: () => "id",
      }),
    );
    expect(fromProtobuf?.logs).toHaveLength(1);
    expect(fromProtobuf?.errors).toHaveLength(1);
    expect(fromProtobuf).toEqual(fromJson);
  });

  it("should keep a __proto__ attribute as a plain own property without mutating Object.prototype", () => {
    const { logs } = normalizeLogs(
      {
        resourceLogs: [
          {
            scopeLogs: [
              {
                logRecords: [
                  {
                    timeUnixNano: 1_700_000_000_000_000_000n,
                    observedTimeUnixNano: 0n,
                    droppedAttributesCount: 0,
                    attributes: [{ key: "__proto__", value: { stringValue: "safe" } }],
                  },
                ],
              },
            ],
          },
        ],
      },
      { now: 1_700_000_000_000_000_000n },
    );

    expect(Object.hasOwn(logs[0]?.attributes ?? {}, "__proto__")).toBe(true);
    expect(logs[0]?.attributes["__proto__"]).toBe("safe");
    expect(Object.getPrototypeOf(logs[0]?.attributes)).toBe(Object.prototype);
  });

  it("should keep a log record out of the errors when only its resource carries an exception", async () => {
    const { logs, errors } = await normalizeFixture({
      resource: {
        ...backendResource,
        [ATTR_EXCEPTION_TYPE]: "TypeError",
        [ATTR_HTTP_ROUTE]: "/signup",
        "exception.stacktrace": "TypeError: boom\n    at handler (/srv/app.ts:5:9)",
      },
      record: (logger) => {
        logger.emit({ severityNumber: SeverityNumber.ERROR, body: "payment declined" });
      },
    });

    expect(logs).toHaveLength(1);
    expect(errors).toEqual([]);
  });

  it("should lift a log record into an error when its exception has only a message", async () => {
    const { errors } = await normalizeFixture({
      resource: backendResource,
      record: (logger) => {
        logger.emit({
          severityNumber: SeverityNumber.ERROR,
          body: "quota exceeded",
          attributes: { [ATTR_EXCEPTION_MESSAGE]: "quota exceeded" },
        });
      },
    });

    expect(errors).toEqual([expect.objectContaining({ message: "quota exceeded", type: "Error" })]);
  });

  it("should name a server error after its method and route unless the record names a transaction", async () => {
    const { errors } = await normalizeFixture({
      resource: backendResource,
      record: (logger) => {
        logger.emit({
          attributes: {
            [ATTR_EXCEPTION_MESSAGE]: "invalid email",
            [ATTR_HTTP_REQUEST_METHOD]: "POST",
            [ATTR_HTTP_ROUTE]: "/signup",
          },
        });
        logger.emit({
          attributes: {
            [ATTR_EXCEPTION_MESSAGE]: "report failed",
            [ATTR_HTTP_ROUTE]: "/reports",
            [OPENPERF_ATTR.transaction]: "nightly-report",
          },
        });
      },
    });

    expect(errors.map((error) => error.transaction)).toEqual(["POST /signup", "nightly-report"]);
  });

  it("should name a browser error after its normalized page path", async () => {
    const { errors } = await normalizeFixture({
      resource: {
        ...backendResource,
        [ATTR_TELEMETRY_SDK_LANGUAGE]: TELEMETRY_SDK_LANGUAGE_VALUE_WEBJS,
      },
      record: (logger) => {
        logger.emit({
          body: "render failed",
          attributes: { [ATTR_EXCEPTION_TYPE]: "TypeError", [ATTR_URL_PATH]: "/orders/1234" },
        });
      },
    });
    expect(errors[0]).toMatchObject({ platform: "browser", transaction: "/orders/:id" });
  });

  it("should read whether an error was handled only from a boolean attribute", async () => {
    const { errors } = await normalizeFixture({
      resource: backendResource,
      record: (logger) => {
        [true, false, "true", undefined].forEach((handled) => {
          logger.emit({
            body: "request failed",
            attributes: {
              [ATTR_EXCEPTION_TYPE]: "ValidationError",
              ...(handled === undefined ? {} : { [OPENPERF_ATTR.errorHandled]: handled }),
            },
          });
        });
      },
    });
    expect(errors.map((error) => error.handled)).toEqual([true, false, null, null]);
  });

  it("should move the valid ones of the latest breadcrumbs off a log record onto its error", async () => {
    const { logs, errors } = await normalizeFixture({
      resource: backendResource,
      record: (logger) => {
        logger.emit({
          body: "request failed",
          attributes: {
            [ATTR_EXCEPTION_TYPE]: "TypeError",
            [OPENPERF_ATTR.breadcrumbs]: [
              ...Array.from({ length: 101 }, (_, second) => click(second)),
              { category: "no timestamp" },
              {
                timestamp: "2026-01-01T00:05:00.000Z",
                category: "fetch",
                level: "error",
                message: "x".repeat(2000),
                data: { status_code: 500 },
              },
            ],
          },
        });
      },
    });
    const breadcrumbs = errors[0]?.breadcrumbs ?? [];
    expect(breadcrumbs).toHaveLength(99);
    expect(breadcrumbs[0]).toEqual({ ...click(3), level: "info", data: {} });
    expect(breadcrumbs.at(-1)).toEqual({
      timestamp: "2026-01-01T00:05:00.000Z",
      category: "fetch",
      level: "error",
      message: "x".repeat(1000),
      data: { status_code: "500" },
    });
    expect(Object.keys(errors[0]?.attributes ?? {})).not.toContain(OPENPERF_ATTR.breadcrumbs);
    expect(Object.keys(logs[0]?.attributes ?? {})).not.toContain(OPENPERF_ATTR.breadcrumbs);
  });

  it("should fall back to the observed time when a record has no timestamp", () => {
    const observedMs = Date.now() - 60_000;
    const observedIso = new Date(observedMs).toISOString().replace("Z", "000Z");
    const document: IExportLogsServiceRequest = {
      resourceLogs: [
        {
          resource: { attributes: [], droppedAttributesCount: 0 },
          scopeLogs: [
            {
              logRecords: [
                {
                  timeUnixNano: "0",
                  observedTimeUnixNano: String(BigInt(observedMs) * 1_000_000n),
                  attributes: [],
                  droppedAttributesCount: 0,
                },
              ],
            },
          ],
        },
      ],
    };
    const { logs } = normalizeLogs(document);
    expect(logs[0]).toMatchObject({
      timestamp: observedIso,
      observedAt: observedIso,
    });
  });

  it("should give the records of a request ids that sort in the order they came", () => {
    const now = String(BigInt(Date.now()) * 1_000_000n);
    const { logs } = normalizeLogs({
      resourceLogs: [
        {
          resource: { attributes: [], droppedAttributesCount: 0 },
          scopeLogs: [
            {
              logRecords: Array.from({ length: 200 }, () => ({
                timeUnixNano: now,
                observedTimeUnixNano: now,
                attributes: [],
                droppedAttributesCount: 0,
              })),
            },
          ],
        },
      ],
    });
    const ids = logs.map((log) => log.id);
    expect(ids).toHaveLength(200);
    expect(ids).toEqual(ids.toSorted());
  });

  it("should date records against the given clock and name rows with the given ids", () => {
    const past = (BigInt(Date.now()) - 30n * 86_400_000n) * 1_000_000n;
    const { logs, errors, rejectedLogRecords } = normalizeLogs(
      {
        resourceLogs: [
          {
            resource: { attributes: [], droppedAttributesCount: 0 },
            scopeLogs: [
              {
                logRecords: [
                  {
                    timeUnixNano: String(past),
                    observedTimeUnixNano: String(past),
                    attributes: [{ key: ATTR_EXCEPTION_TYPE, value: { stringValue: "TypeError" } }],
                    droppedAttributesCount: 0,
                  },
                ],
              },
            ],
          },
        ],
      },
      { now: past, createId: (timestamp) => `row-${timestamp}` },
    );
    expect(rejectedLogRecords).toBe(0);
    expect([...logs, ...errors].map((row) => row.id)).toEqual([
      `row-${logs[0]?.timestamp}`,
      `row-${logs[0]?.timestamp}`,
    ]);
  });

  it("should reject a record whose only time, the observed one, is ahead of the window", () => {
    const { logs, rejectedLogRecords } = normalizeLogs({
      resourceLogs: [
        {
          resource: { attributes: [], droppedAttributesCount: 0 },
          scopeLogs: [
            {
              logRecords: [
                {
                  timeUnixNano: "0",
                  observedTimeUnixNano: String((BigInt(Date.now()) + 660_000n) * 1_000_000n),
                  attributes: [],
                  droppedAttributesCount: 0,
                },
              ],
            },
          ],
        },
      ],
    });
    expect(logs).toEqual([]);
    expect(rejectedLogRecords).toBe(1);
  });

  it("should carry the trace context of a log record as hex ids", async () => {
    const traceId = "0af7651916cd43dd8448eb211c80319c";
    const spanId = "b7ad6b7169203331";
    const { logs } = await normalizeFixture({
      resource: backendResource,
      record: (logger) => {
        logger.emit({
          body: "correlated",
          context: trace.setSpanContext(context.active(), {
            traceId,
            spanId,
            traceFlags: 1,
            isRemote: true,
          }),
        });
      },
    });
    expect(logs[0]).toMatchObject({ traceId, spanId });
  });

  it("should drop a browser noise record and count it", async () => {
    const { logs, errors, noiseErrors } = await normalizeFixture({
      resource: { [ATTR_TELEMETRY_SDK_LANGUAGE]: TELEMETRY_SDK_LANGUAGE_VALUE_WEBJS },
      record: (logger) => {
        logger.emit({
          severityNumber: SeverityNumber.FATAL,
          body: "ResizeObserver loop limit exceeded",
          attributes: { [ATTR_EXCEPTION_MESSAGE]: "ResizeObserver loop limit exceeded" },
        });
        logger.emit({
          severityNumber: SeverityNumber.FATAL,
          body: "cart is empty",
          attributes: { [ATTR_EXCEPTION_MESSAGE]: "cart is empty" },
        });
      },
    });

    expect(logs.map((log) => log.body)).toEqual(["cart is empty"]);
    expect(errors.map((error) => error.message)).toEqual(["cart is empty"]);
    expect(noiseErrors).toBe(1);
  });

  it.each([
    {
      name: "the recommended parameters",
      filteredQueryParams: null,
      query: "token=FILTERED&invite=7",
    },
    {
      name: "the parameters a project lists",
      filteredQueryParams: ["invite"],
      query: "token=abc&invite=FILTERED",
    },
  ])("should filter $name in the URL of a log record", ({ filteredQueryParams, query }) => {
    const sentAt = BigInt(Date.now()) * 1_000_000n;
    const { logs } = normalizeLogs(
      {
        resourceLogs: [
          {
            scopeLogs: [
              {
                logRecords: [
                  {
                    timeUnixNano: String(sentAt),
                    observedTimeUnixNano: String(sentAt),
                    body: { stringValue: "request failed" },
                    attributes: [
                      {
                        key: "url.full",
                        value: { stringValue: "https://api.test/orders?token=abc&invite=7" },
                      },
                    ],
                    droppedAttributesCount: 0,
                  },
                ],
              },
            ],
          },
        ],
      },
      { filteredQueryParams },
    );

    expect(logs[0]?.attributes["url.full"]).toBe(`https://api.test/orders?${query}`);
  });
});
