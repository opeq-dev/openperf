import { decodedMappings, type TraceMap } from "@jridgewell/trace-mapping";

import type { NameIndex } from "./types";

const numberValues = (values: readonly string[]) => {
  const ids = new Map<string, number>();

  const positions = values.map((value) => {
    const known = ids.get(value);

    if (known !== undefined) {
      return known;
    }

    ids.set(value, ids.size);

    return ids.size - 1;
  });

  return { ids, positions };
};

export const buildNameIndex = (map: TraceMap): NameIndex => {
  const names = numberValues(map.names);
  const sources = numberValues(map.resolvedSources);
  const pairs = new Set<number>();

  for (const line of decodedMappings(map)) {
    for (const segment of line) {
      if (segment.length === 5) {
        const name = names.positions[segment[4]];
        const source = sources.positions[segment[1]];

        if (name !== undefined && source !== undefined) {
          pairs.add(name * sources.ids.size + source);
        }
      }
    }
  }

  return { pairs, names: names.ids, sources: sources.ids };
};
