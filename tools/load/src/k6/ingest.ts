import { SharedArray } from "k6/data";
import exec from "k6/execution";
import http from "k6/http";
import { Counter, Trend } from "k6/metrics";
import type { Options, Scenario } from "k6/options";

const BATCH = Number(__ENV.LOAD_BATCH);

const ERROR_RATE = Number(__ENV.LOAD_ERROR_RATE);

interface ErrorKind {
  message: string;
  stacktrace: string;
  type: string;
}

const errorKinds = new SharedArray<ErrorKind>("error kinds", () =>
  JSON.parse(open(__ENV.LOAD_ERROR_KINDS_PATH ?? "")),
);

const acceptedSpans = new Counter("load_accepted_spans");
const acceptedLogs = new Counter("load_accepted_logs");
const acceptedErrors = new Counter("load_accepted_errors");
const shed = new Counter("load_shed_requests");
const failed = new Counter("load_failed_requests");
const acceptedDuration = new Trend("load_accepted_duration", true);

interface ToScenarioParams {
  exec: string;
  rate: number;
}

const toScenario = ({ exec: name, rate }: ToScenarioParams): Scenario => ({
  executor: "constant-arrival-rate",
  exec: name,
  rate,
  timeUnit: "1s",
  duration: `${__ENV.LOAD_DURATION_SECONDS}s`,
  preAllocatedVUs: 50,
  maxVUs: 500,
});

export const options: Options = {
  discardResponseBodies: true,
  summaryTrendStats: ["med", "p(95)", "p(99)"],
  scenarios: {
    traces: toScenario({ exec: "sendTraces", rate: Number(__ENV.LOAD_RATE) }),
    logs: toScenario({ exec: "sendLogs", rate: Number(__ENV.LOAD_RATE) }),
    ...(ERROR_RATE > 0 ? { errors: toScenario({ exec: "sendErrors", rate: ERROR_RATE }) } : {}),
  },
};

const toHex = (bytes: number) =>
  Array.from({ length: bytes }, () =>
    Math.floor(Math.random() * 256)
      .toString(16)
      .padStart(2, "0"),
  ).join("");

const toText = (value: string) => ({ stringValue: value });

const resource = {
  attributes: [
    { key: "service.name", value: toText("load") },
    { key: "deployment.environment.name", value: toText("load") },
    { key: __ENV.LOAD_RUN_ATTRIBUTE, value: toText(__ENV.LOAD_RUN_ID ?? "") },
  ],
};

interface SendParams {
  accepted: readonly Counter[];
  document: unknown;
  path: string;
}

const send = ({ accepted, document, path }: SendParams) => {
  const response = http.post(`${__ENV.LOAD_INGEST_URL}${path}`, JSON.stringify(document), {
    headers: {
      Authorization: `Bearer ${__ENV.LOAD_PROJECT_KEY}`,
      "Content-Type": "application/json",
    },
    compression: "gzip",
  });

  if (response.status === 200) {
    accepted.forEach((counter) => counter.add(BATCH));
    acceptedDuration.add(response.timings.duration);
  } else if (response.status === 429 || response.status === 503) {
    shed.add(1);
  } else {
    failed.add(1);
  }
};

export const sendTraces = () => {
  const traceId = toHex(16);
  const rootId = toHex(8);
  const startMs = Date.now() - 5;

  send({
    path: "/v1/traces",
    accepted: [acceptedSpans],
    document: {
      resourceSpans: [
        {
          resource,
          scopeSpans: [
            {
              scope: { name: "k6" },
              spans: Array.from({ length: BATCH }, (_, index) => ({
                traceId,
                startTimeUnixNano: `${startMs}000000`,
                endTimeUnixNano: `${startMs + 5}000000`,
                status: { code: 0 },
                ...(index === 0
                  ? {
                      spanId: rootId,
                      name: "GET /orders/:id",
                      kind: 2,
                      attributes: [
                        { key: "http.request.method", value: toText("GET") },
                        { key: "http.route", value: toText("/orders/:id") },
                        { key: "http.response.status_code", value: { intValue: 200 } },
                      ],
                    }
                  : {
                      spanId: toHex(8),
                      parentSpanId: rootId,
                      name: "SELECT orders",
                      kind: 3,
                      attributes: [
                        { key: "db.system.name", value: toText("postgresql") },
                        {
                          key: "db.query.text",
                          value: toText(
                            `SELECT id, total, status FROM orders WHERE customer_id = ${index} AND status IN ('paid', 'shipped') LIMIT 50`,
                          ),
                        },
                      ],
                    }),
              })),
            },
          ],
        },
      ],
    },
  });
};

export const sendLogs = () => {
  const now = `${Date.now()}000000`;

  send({
    path: "/v1/logs",
    accepted: [acceptedLogs],
    document: {
      resourceLogs: [
        {
          resource,
          scopeLogs: [
            {
              scope: { name: "k6" },
              logRecords: Array.from({ length: BATCH }, (_, index) => ({
                timeUnixNano: now,
                observedTimeUnixNano: now,
                severityNumber: 9,
                severityText: "INFO",
                body: toText(`order ${index} accepted`),
                attributes: [
                  { key: "http.route", value: toText("/orders/:id") },
                  { key: __ENV.LOAD_ITEM_ATTRIBUTE, value: toText(toHex(8)) },
                ],
              })),
            },
          ],
        },
      ],
    },
  });
};

const readErrorKind = (position: number) => {
  const kind = errorKinds[position % errorKinds.length];

  if (!kind) {
    throw new Error("No error kinds were loaded");
  }

  return kind;
};

export const sendErrors = () => {
  const now = `${Date.now()}000000`;

  send({
    path: "/v1/logs",
    accepted: [acceptedLogs, acceptedErrors],
    document: {
      resourceLogs: [
        {
          resource: {
            attributes: [
              ...resource.attributes,
              { key: "telemetry.sdk.language", value: toText("nodejs") },
            ],
          },
          scopeLogs: [
            {
              scope: { name: "k6" },
              logRecords: Array.from({ length: BATCH }, (_, index) => {
                const kind = readErrorKind(exec.scenario.iterationInTest * BATCH + index);

                return {
                  timeUnixNano: now,
                  observedTimeUnixNano: now,
                  severityNumber: 17,
                  severityText: "ERROR",
                  body: toText(kind.message),
                  traceId: toHex(16),
                  spanId: toHex(8),
                  attributes: [
                    { key: "exception.type", value: toText(kind.type) },
                    { key: "exception.message", value: toText(kind.message) },
                    { key: "exception.stacktrace", value: toText(kind.stacktrace) },
                    { key: "http.route", value: toText("/orders/:id") },
                    { key: __ENV.LOAD_ITEM_ATTRIBUTE, value: toText(toHex(8)) },
                  ],
                };
              }),
            },
          ],
        },
      ],
    },
  });
};

export const handleSummary = (data: unknown) => ({
  [__ENV.LOAD_SUMMARY_PATH ?? ""]: JSON.stringify(data),
});
