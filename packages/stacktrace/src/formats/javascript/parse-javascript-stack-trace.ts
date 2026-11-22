import { readStackTrace, toParsedStackTrace } from "../../libs/reader";
import type { ParsedStackTrace } from "../../types";
import { javascriptFormat } from "./javascript-format";

export const parseJavaScriptStackTrace = (stack: string): ParsedStackTrace => {
  return toParsedStackTrace(readStackTrace({ formats: [javascriptFormat], stack }));
};
