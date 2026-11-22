import { getErrorClaimKey } from "@openperf/server/ingest";
import {
  enrichErrors,
  normalizeLogs,
  type NormalizeOptions,
  normalizeTraces,
} from "@openperf/server/otlp";
import { OPENPERF_ATTR } from "@openperf/shared/attributes";
import { unique } from "radashi";
import { ulid } from "ulid";

import { createSeededRandom } from "../create-seeded-random";
import { buildOtlpBatch } from "../otlp";
import type { SeedProjects, TelemetryDraft } from "../types";
import type { NormalizedBatch } from "./types";

interface NormalizeBatchParams {
  draft: TelemetryDraft;
  nowMs: number;
  projects: SeedProjects;
}

export const normalizeBatch = ({
  draft,
  nowMs,
  projects,
}: NormalizeBatchParams): NormalizedBatch => {
  const claimed = new Set<string>();

  const parts = unique([...draft.spans, ...draft.logs].map((item) => item.resource.service)).map(
    (service) => {
      const projectId = projects[service];
      const spans = draft.spans.filter((span) => span.resource.service === service);
      const batch = buildOtlpBatch({
        spans,
        logs: draft.logs.filter((log) => log.resource.service === service),
      });

      const random = createSeededRandom(
        `${projectId}:${service}:${nowMs}:${spans[0]?.spanId ?? [...draft.occurrences.keys()][0] ?? ""}`,
      );

      const options: NormalizeOptions = {
        now: BigInt(nowMs) * 1_000_000n,
        createId: (timestamp: string) => ulid(Date.parse(timestamp), random),
      };

      const traces = normalizeTraces(batch.traces, options);
      const logs = normalizeLogs(batch.logs, options);

      return {
        spans: traces.spans.map((span) => Object.assign(span, { projectId })),
        logs: logs.logs.map((log) => Object.assign(log, { projectId })),
        rejected: traces.rejectedSpans + logs.rejectedLogRecords,
        errors: [...traces.errors, ...logs.errors]
          .filter((error) => {
            const key = getErrorClaimKey({ error, projectId });

            if (key === null) {
              return true;
            }

            if (claimed.has(key)) {
              return false;
            }

            claimed.add(key);
            return true;
          })
          .flatMap((error) =>
            enrichErrors({
              errors: [error],
              context: draft.occurrences.get(error.attributes[OPENPERF_ATTR.errorId] ?? "")
                ?.context ?? {
                clientAddress: null,
                userAgent: null,
              },
            }),
          )
          .map((error) => Object.assign(error, { projectId })),
      };
    },
  );

  return {
    spans: parts.flatMap((part) => part.spans),
    logs: parts.flatMap((part) => part.logs),
    rejected: parts.reduce((sum, part) => sum + part.rejected, 0),
    errors: parts.flatMap((part) => part.errors),
  };
};
