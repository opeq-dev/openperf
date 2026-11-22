import { getErrorClaimKey } from "@openperf/server/ingest";
import {
  enrichErrors,
  type NormalizedError,
  normalizeLogs,
  type NormalizeOptions,
  normalizeTraces,
} from "@openperf/server/otlp";
import { OPENPERF_ATTR } from "@openperf/shared/attributes";
import { ulid } from "ulid";

import { createSeededRandom } from "../create-seeded-random";
import { buildOtlpBatch } from "../otlp";
import type { TelemetryDraft } from "../types";
import type { NormalizedBatch } from "./types";

interface NormalizeBatchParams {
  draft: TelemetryDraft;
  nowMs: number;
  projectId: string;
}

export const normalizeBatch = ({
  draft,
  nowMs,
  projectId,
}: NormalizeBatchParams): NormalizedBatch => {
  const batch = buildOtlpBatch({ spans: draft.spans, logs: draft.logs });

  const random = createSeededRandom(
    `${projectId}:${nowMs}:${draft.spans[0]?.spanId ?? [...draft.occurrences.keys()][0] ?? ""}`,
  );

  const options: NormalizeOptions = {
    now: BigInt(nowMs) * 1_000_000n,
    createId: (timestamp: string) => ulid(Date.parse(timestamp), random),
  };

  const traces = normalizeTraces(batch.traces, options);
  const logs = normalizeLogs(batch.logs, options);
  const claimed = new Set<string>();

  const isFirstCopy = (error: NormalizedError) => {
    const key = getErrorClaimKey({ error, projectId });

    if (key === null) {
      return true;
    }

    if (claimed.has(key)) {
      return false;
    }

    claimed.add(key);
    return true;
  };

  return {
    spans: traces.spans,
    logs: logs.logs,
    rejected: traces.rejectedSpans + logs.rejectedLogRecords,
    errors: [...traces.errors, ...logs.errors]
      .filter((error) => isFirstCopy(error))
      .flatMap((error) =>
        enrichErrors({
          errors: [error],
          context: draft.occurrences.get(error.attributes[OPENPERF_ATTR.errorId] ?? "")
            ?.context ?? {
            clientAddress: null,
            userAgent: null,
          },
        }),
      ),
  };
};
