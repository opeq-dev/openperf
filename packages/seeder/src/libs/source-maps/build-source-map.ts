import { addMapping, GenMapping, toEncodedMap } from "@jridgewell/gen-mapping";

import { getBundlePath } from "./get-bundle-path";
import type { SourceBundle } from "./types";

interface BuildSourceMapParams {
  bundle: SourceBundle;
  version: string;
}

export const buildSourceMap = ({ bundle, version }: BuildSourceMapParams): string => {
  const map = new GenMapping({ file: getBundlePath(version).split("/").at(-1) ?? "app.js" });

  [...bundle.values()].forEach((frame) => {
    addMapping(map, {
      generated: { line: 1, column: frame.target },
      source: `webpack://app/./src/${frame.source}`,
      original: { line: frame.line, column: frame.column },
      name: frame.callee,
    });
  });

  return JSON.stringify(toEncodedMap(map));
};
