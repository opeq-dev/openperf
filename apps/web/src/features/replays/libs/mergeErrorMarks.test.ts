import { describe, expect, it } from "bun:test";

import { createReplayError } from "../testing";
import { mergeErrorMarks } from "./mergeErrorMarks";
import type { ReplayMark } from "./types";

const navigation: ReplayMark = {
  id: 0,
  kind: "navigation",
  label: "/checkout",
  level: "info",
  offsetMs: 0,
};

const request: ReplayMark = {
  id: 1,
  kind: "request",
  label: "POST /orders",
  level: "info",
  offsetMs: 5000,
  request: {
    durationMs: 120,
    host: "api.shop.test",
    method: "POST",
    path: "/orders",
    spanId: null,
    status: 500,
    traceId: "t1",
  },
};

describe("mergeErrorMarks", () => {
  it("should add errors from other projects to the timeline in offset order", () => {
    expect(
      mergeErrorMarks({
        marks: [navigation, request],
        replay: {
          projectId: "web",
          startedAt: "2026-11-22T14:00:00.000Z",
          errors: [
            createReplayError({ projectId: "web", timestamp: "2026-11-22T14:00:01.000Z" }),
            createReplayError({
              projectId: "api",
              type: "DbError",
              message: "deadlock",
              timestamp: "2026-11-22T14:00:09.000Z",
              traceId: "t1",
            }),
            createReplayError({
              projectId: "api",
              type: "Timeout",
              message: "slow",
              timestamp: "2026-11-22T14:00:02.000Z",
            }),
          ],
        },
      }),
    ).toEqual([
      navigation,
      { id: -2, kind: "error", label: "Timeout: slow", level: "error", offsetMs: 2000 },
      request,
      { id: -1, kind: "error", label: "DbError: deadlock", level: "error", offsetMs: 5000 },
    ]);
  });
});
