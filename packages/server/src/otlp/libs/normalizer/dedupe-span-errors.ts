import { getOrInsertComputed, mapify } from "radashi";

import type { Span } from "../../models";
import { readOptionalText } from "../values";
import { createCulprit } from "./create-culprit";
import type { NormalizedError } from "./extract-error";
import { readErrorFrames } from "./read-error-frames";

interface Candidate {
  chain: SegmentedSpan[];
  error: NormalizedError;
}

interface DedupeSpanErrorsParams {
  errors: readonly NormalizedError[];
  spans: readonly SegmentedSpan[];
}

type SegmentedSpan = Pick<
  Span,
  "parentSpanId" | "segmentId" | "segmentTransaction" | "spanId" | "traceId" | "userId"
>;

const toKey = (traceId: string, spanId: string) => `${traceId}:${spanId}`;

export const dedupeSpanErrors = ({ errors, spans }: DedupeSpanErrorsParams): NormalizedError[] => {
  const byKey = mapify(spans, (span) => toKey(span.traceId, span.spanId));

  const readChain = (start: SegmentedSpan) => {
    const chain = [start];
    let current = start;

    while (current.spanId !== current.segmentId && current.parentSpanId !== null) {
      const parent = byKey.get(toKey(current.traceId, current.parentSpanId));

      if (!parent || chain.includes(parent)) {
        break;
      }

      chain.push(parent);
      current = parent;
    }

    return chain;
  };

  const groups = new Map<string, Candidate[]>();

  errors.forEach((error) => {
    const span =
      error.traceId && error.spanId ? byKey.get(toKey(error.traceId, error.spanId)) : undefined;

    const key = span ? `${span.traceId}:${span.segmentId}:${error.fingerprint}` : error.id;

    getOrInsertComputed(groups, key, () => []).push({
      error,
      chain: span ? readChain(span) : [],
    });
  });

  return [...groups.values()].map((candidates) => {
    const survivor = candidates.reduce((best, candidate) =>
      candidate.chain.length < best.chain.length ? candidate : best,
    );

    const transaction =
      survivor.error.transaction ?? readOptionalText(survivor.chain[0]?.segmentTransaction);

    const userId =
      survivor.error.userId ??
      candidates.find((candidate) => candidate.error.userId)?.error.userId ??
      survivor.chain.find((span) => span.userId)?.userId ??
      null;

    return Object.assign({}, survivor.error, {
      transaction,
      userId,
      culprit:
        survivor.error.culprit ??
        createCulprit({ frames: readErrorFrames(survivor.error), transaction }),
    });
  });
};
