import { decodedMappings } from "@jridgewell/trace-mapping";
import { sum } from "radashi";

import { INDEX_ENTRY_BYTES, LINE_BYTES, SEGMENT_BYTES, STRING_BYTES } from "./constants";
import type { IndexedSourceMap } from "./types";

const measureStrings = (values: readonly string[]) =>
  sum(values, (value) => STRING_BYTES + value.length);

export const estimateSourceMapBytes = ({ index, map }: IndexedSourceMap) => {
  const lines = decodedMappings(map);

  return (
    lines.length * LINE_BYTES +
    sum(lines, (line) => line.length) * SEGMENT_BYTES +
    measureStrings(map.names) +
    measureStrings(map.resolvedSources) * 2 +
    (index.pairs.size + index.names.size + index.sources.size) * INDEX_ENTRY_BYTES
  );
};
