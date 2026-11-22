import { decodedMap, FlattenMap, TraceMap } from "@jridgewell/trace-mapping";

import { buildNameIndex } from "./build-name-index";
import { estimateSourceMapBytes } from "./estimate-source-map-bytes";
import { parseSourceMap } from "./parse-source-map";

export const loadSourceMap = (raw: string) => {
  const map = new TraceMap(decodedMap(new FlattenMap(parseSourceMap(raw))));
  const index = buildNameIndex(map);

  return { map, index, size: estimateSourceMapBytes({ map, index }) };
};
