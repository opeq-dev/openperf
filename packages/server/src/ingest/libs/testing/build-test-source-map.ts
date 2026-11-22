import { addMapping, GenMapping, toEncodedMap } from "@jridgewell/gen-mapping";

interface TestMapping {
  generated: { column: number; line: number };
  name: string;
  original: { column: number; line: number };
  source: string;
}

export const buildTestSourceMap = (mappings: TestMapping[]) => {
  const map = new GenMapping({ file: "app.js" });
  mappings.forEach((mapping) => addMapping(map, mapping));

  return JSON.stringify(toEncodedMap(map));
};
