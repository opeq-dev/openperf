import { stackFormats } from "./formats/stack-formats";
import { readStackTrace, toParsedStackTrace } from "./libs/reader";
import type { ParsedStackTrace } from "./types";

export const parseStackTrace = (stack: string, language?: string): ParsedStackTrace => {
  return toParsedStackTrace(readStackTrace({ formats: stackFormats, language, stack }));
};
