import { describe, expect, it } from "vite-plus/test";

import type { StepResult } from "../types";
import { listStepProblems } from "./list-step-problems";

const once = { stored: 100, distinct: 100 };

const buildResult = (overrides: Partial<StepResult> = {}): StepResult => ({
  plan: { rate: 50, errorRate: 5, durationSeconds: 30, batch: 10 },
  accepted: { spans: 100, logs: 100, errors: 100 },
  stored: { spans: once, logs: once, errors: once },
  drainMs: 120,
  peak: { pending: 3, lagMs: 40 },
  errorIntakePeak: { pending: 2, lagMs: 30 },
  shed: 0,
  failed: 0,
  dropped: 0,
  latencyMs: { p50: 2, p95: 4, p99: 6 },
  ...overrides,
});

describe("listStepProblems", () => {
  it("should find no problems when every accepted row is stored once", () => {
    expect(listStepProblems(buildResult())).toEqual([]);
  });

  it("should find no problems when the error intake is not watched", () => {
    expect(listStepProblems(buildResult({ errorIntakePeak: null }))).toEqual([]);
  });

  it.each([
    [{ failed: 2 }, "2 requests failed"],
    [{ shed: 7 }, "7 requests shed"],
    [{ dropped: 4 }, "4 iterations dropped by k6"],
    [{ peak: { pending: 900, lagMs: 6200 } }, "queue lag reached 6200 ms"],
    [{ errorIntakePeak: { pending: 400, lagMs: 7100 } }, "error intake lag reached 7100 ms"],
  ])("should report %o", (overrides, problem) => {
    expect(listStepProblems(buildResult(overrides))).toEqual([problem]);
  });

  it("should count the rows of every signal that were not stored in time", () => {
    expect(
      listStepProblems(
        buildResult({
          drainMs: null,
          stored: {
            spans: { stored: 90, distinct: 90 },
            logs: { stored: 95, distinct: 95 },
            errors: { stored: 80, distinct: 80 },
          },
        }),
      ),
    ).toEqual(["35 rows not stored after 60 s"]);
  });

  it.each([
    [{ spans: { stored: 110, distinct: 100 }, logs: once, errors: once }],
    [{ spans: once, logs: once, errors: { stored: 110, distinct: 100 } }],
  ])("should count rows stored more than once in %o", (stored) => {
    expect(listStepProblems(buildResult({ stored }))).toEqual(["10 duplicate rows"]);
  });

  it("should accept rows stored from requests that k6 saw fail", () => {
    expect(
      listStepProblems(
        buildResult({
          failed: 1,
          stored: { spans: { stored: 110, distinct: 110 }, logs: once, errors: once },
        }),
      ),
    ).toEqual(["1 requests failed"]);
  });
});
