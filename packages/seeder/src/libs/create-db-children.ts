import { clamp } from "radashi";

import { buildDbAttributes } from "./build-db-attributes";
import { createSpanDraft } from "./create-span-draft";
import { generateRandomHex } from "./generate-random-hex";
import type { SpanCommon, SpanDraft } from "./types";

interface CreateDbChildrenParams {
  common: SpanCommon;
  names: readonly string[];
  parent: Pick<SpanDraft, "endMs" | "spanId" | "startMs">;
  system: string;
}

export const createDbChildren = ({
  common,
  names,
  parent,
  system,
}: CreateDbChildrenParams): SpanDraft[] => {
  const slotMs = Math.max(
    1,
    Math.floor((parent.endMs - parent.startMs - 2) / Math.max(1, names.length)),
  );

  return names.map((name, index) => {
    const startMs = clamp(parent.startMs + 1 + index * slotMs, parent.startMs, parent.endMs);

    return createSpanDraft({
      common,
      span: {
        spanId: generateRandomHex(16),
        parentSpanId: parent.spanId,
        name,
        kind: "client",
        startMs,
        endMs: clamp(startMs + Math.max(1, slotMs - 1), startMs, parent.endMs),
        attributes: buildDbAttributes({ name, system }),
      },
    });
  });
};
