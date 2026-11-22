import type { SectionedSourceMapInput } from "@jridgewell/trace-mapping";

type SourceMapDocument = Exclude<SectionedSourceMapInput, string> & Record<string, unknown>;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isSourceMapDocument = (value: unknown): value is SourceMapDocument =>
  isRecord(value) && (typeof value.mappings === "string" || Array.isArray(value.sections));

const stripContentKeys = (document: Record<string, unknown>) => {
  delete document.sourcesContent;
  delete document.ignoreList;
  delete document.x_google_ignoreList;

  if (Array.isArray(document.sections)) {
    for (const section of document.sections) {
      if (isRecord(section) && isRecord(section.map)) {
        delete section.map.sourcesContent;
        delete section.map.ignoreList;
        delete section.map.x_google_ignoreList;
      }
    }
  }
};

export const parseSourceMap = (raw: string): SectionedSourceMapInput => {
  const document: unknown = JSON.parse(raw);

  if (!isSourceMapDocument(document)) {
    return raw;
  }

  stripContentKeys(document);
  return document;
};
