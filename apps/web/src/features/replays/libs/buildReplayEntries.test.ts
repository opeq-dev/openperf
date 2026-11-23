import { describe, expect, it } from "vite-plus/test";

import type { LogEvent, ReplayError } from "@/libs/api";

import { buildReplayEntries } from "./buildReplayEntries";

const error: ReplayError = {
  attributes: {},
  culprit: null,
  environment: "production",
  fingerprint: "f1",
  groupId: null,
  handled: false,
  id: "e1",
  level: "error",
  message: "x is undefined",
  platform: "browser",
  projectId: "p1",
  rawStack: null,
  resourceAttributes: {},
  spanId: null,
  stack: null,
  timestamp: "2026-11-22T14:00:04.000Z",
  traceId: null,
  transaction: null,
  type: "TypeError",
  userId: null,
};

const log: LogEvent = {
  attributes: {},
  body: "order created",
  environment: "production",
  id: "l1",
  observedAt: "2026-11-22T14:00:02.000Z",
  platform: "server",
  projectId: "p2",
  resourceAttributes: {},
  scopeName: null,
  severity: "info",
  severityNumber: 9,
  spanId: null,
  timestamp: "2026-11-22T14:00:02.000Z",
  traceId: null,
};

describe("buildReplayEntries", () => {
  it("should keep requests, console lines, session errors and logs in offset order", () => {
    expect(
      buildReplayEntries({
        marks: [
          { id: 1, kind: "console", label: "boot", level: "info", offsetMs: 1000 },
          { id: 2, kind: "error", label: "TypeError: x", level: "error", offsetMs: 4000 },
          { id: 3, kind: "click", label: "button.pay", level: "info", offsetMs: 5000 },
        ],
        replay: {
          errors: [error],
          logs: [log],
          projectId: "p1",
          startedAt: "2026-11-22T14:00:00.000Z",
        },
      }).map(({ category, id, offsetMs }) => ({ category, id, offsetMs })),
    ).toEqual([
      { category: "console", id: "mark:1", offsetMs: 1000 },
      { category: "logs", id: "log:l1", offsetMs: 2000 },
      { category: "errors", id: "error:e1", offsetMs: 4000 },
    ]);
  });
});
