import { isPlainObject } from "radashi";

import { LINE_BYTES, SEGMENT_BYTES } from "./constants";

const SEMICOLON = 59;
const COMMA = 44;

const measureMappings = (mappings: string) => {
  let lines = 1;
  let segments = 0;
  let isLineEmpty = true;

  for (let index = 0; index < mappings.length; index += 1) {
    const code = mappings.codePointAt(index);

    if (code === SEMICOLON) {
      lines += 1;
      isLineEmpty = true;
    } else if (code === COMMA) {
      segments += 1;
    } else if (isLineEmpty) {
      segments += 1;
      isLineEmpty = false;
    }
  }

  return lines * LINE_BYTES + segments * SEGMENT_BYTES;
};

export const estimateDecodeBytes = (document: object) => {
  const pending: object[] = [document];
  let bytes = 0;

  for (let map = pending.pop(); map; map = pending.pop()) {
    if ("mappings" in map && typeof map.mappings === "string") {
      bytes += measureMappings(map.mappings);
    }

    if ("sections" in map && Array.isArray(map.sections)) {
      map.sections.forEach((section: unknown) => {
        if (isPlainObject(section) && "map" in section && isPlainObject(section.map)) {
          pending.push(section.map);
        }
      });
    }
  }

  return bytes;
};
