import type { ApiResult } from "../../types";
import { listApiProblems } from "../api";
import { toRow } from "./to-row";

export const buildApiReport = (result: ApiResult) =>
  [
    toRow(["Endpoint", "Requests", "Failed", "p50, ms", "p95, ms", "p99, ms"]),
    toRow(Array.from({ length: 6 }, () => "---")),
    ...result.endpoints.map((endpoint) =>
      toRow([
        endpoint.name,
        endpoint.requests,
        endpoint.failed,
        endpoint.latencyMs.p50.toFixed(1),
        endpoint.latencyMs.p95.toFixed(1),
        endpoint.latencyMs.p99.toFixed(1),
      ]),
    ),
    "",
    `${result.plan.rate} pages/s for ${result.plan.durationSeconds} s: ${listApiProblems(result).join("; ") || "ok"}`,
    "",
  ].join("\n");
