import { decodedMap, FlattenMap, TraceMap } from "@jridgewell/trace-mapping";

import { buildNameIndex } from "./build-name-index";
import { estimateDecodeBytes } from "./estimate-decode-bytes";
import { estimateSourceMapBytes } from "./estimate-source-map-bytes";
import { OversizedSourceMapError } from "./oversized-source-map-error";
import { parseSourceMap } from "./parse-source-map";

export const loadSourceMap = (raw: string, maxBytes: number) => {
  const document = parseSourceMap(raw);
  const decodeBytes = estimateDecodeBytes(document);

  if (decodeBytes > maxBytes) {
    throw new OversizedSourceMapError({ maxBytes, size: decodeBytes });
  }

  const map = new TraceMap(decodedMap(new FlattenMap(document)));
  const index = buildNameIndex(map);

  return { map, index, size: estimateSourceMapBytes({ map, index }) };
};
