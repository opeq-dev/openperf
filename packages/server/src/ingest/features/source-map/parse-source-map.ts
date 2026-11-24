import type { SectionedSourceMapInput } from "@jridgewell/trace-mapping";
import { z } from "zod";

import { InvalidSourceMapError } from "./invalid-source-map-error";
import { isJsonStructureBounded } from "./is-json-structure-bounded";

type SourceMapDocument = Exclude<SectionedSourceMapInput, string> & Record<string, unknown>;

const sourceMapSchema = z.union([
  z.looseObject({
    version: z.literal(3),
    mappings: z.string(),
    sources: z.array(z.string().nullable()),
  }),
  z.looseObject({
    version: z.literal(3),
    sections: z.array(z.looseObject({ map: z.looseObject({}) })),
  }),
]);

const isSourceMapDocument = (value: unknown): value is SourceMapDocument =>
  sourceMapSchema.safeParse(value).success;

const parseJson = (raw: string): unknown => {
  try {
    return JSON.parse(raw);
  } catch (error) {
    throw new InvalidSourceMapError("Source map is not JSON", { cause: error });
  }
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const stripContentKeys = (document: Record<string, unknown>) => {
  delete document.sourcesContent;
  delete document.ignoreList;
  delete document.x_google_ignoreList;

  if (Array.isArray(document.sections)) {
    document.sections.forEach((section: unknown) => {
      if (isRecord(section) && isRecord(section.map)) {
        stripContentKeys(section.map);
      }
    });
  }
};

export const parseSourceMap = (raw: string): SourceMapDocument => {
  if (!isJsonStructureBounded(raw)) {
    throw new InvalidSourceMapError("Source map holds more values than a source map can");
  }

  const document = parseJson(raw);

  if (!isSourceMapDocument(document)) {
    throw new InvalidSourceMapError("Source map is not a version 3 source map");
  }

  stripContentKeys(document);
  return document;
};
