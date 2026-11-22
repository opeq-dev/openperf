import type { StepResult } from "../../types";
import { listStepProblems } from "../list-step-problems";
import { toRow } from "./to-row";

const toPerSecond = (count: number, result: StepResult) =>
  Math.round(count / result.plan.durationSeconds);

export const buildReport = (results: readonly StepResult[]) =>
  [
    toRow([
      "Requests/s per signal",
      "Error requests/s",
      "Spans/s",
      "Logs/s",
      "Errors/s",
      "p50, ms",
      "p95, ms",
      "p99, ms",
      "Peak queue",
      "Peak lag, ms",
      "Peak error queue",
      "Peak error lag, ms",
      "Stored after, s",
      "Result",
    ]),
    toRow(Array.from({ length: 14 }, () => "---")),
    ...results.map((result) =>
      toRow([
        result.plan.rate,
        result.plan.errorRate,
        toPerSecond(result.accepted.spans, result),
        toPerSecond(result.accepted.logs, result),
        toPerSecond(result.accepted.errors, result),
        result.latencyMs.p50.toFixed(1),
        result.latencyMs.p95.toFixed(1),
        result.latencyMs.p99.toFixed(1),
        result.peak.pending,
        result.peak.lagMs,
        result.errorIntakePeak?.pending ?? "—",
        result.errorIntakePeak?.lagMs ?? "—",
        result.drainMs === null ? "—" : (result.drainMs / 1000).toFixed(1),
        listStepProblems(result).join("; ") || "ok",
      ]),
    ),
    "",
  ].join("\n");
