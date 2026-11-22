import type { StackFrame, StackLine } from "../../types";
import { GECKO_FRAME_PATTERN, JAVASCRIPT_LIBRARY_PATTERN, V8_FRAME_PATTERN } from "./constants";
import { isBrowserExtensionFile } from "./is-browser-extension-file";
import { toJavaScriptSignature } from "./to-javascript-signature";

export const readJavaScriptFrame = ({ raw, text }: StackLine): null | StackFrame => {
  const match = V8_FRAME_PATTERN.exec(text) ?? GECKO_FRAME_PATTERN.exec(text);

  if (!match) {
    return null;
  }

  const [, callee = null, file = "", line, column] = match;

  return {
    raw,
    callee,
    file,
    line: line ? Number(line) : null,
    column: column ? Number(column) : null,
    inApp: !JAVASCRIPT_LIBRARY_PATTERN.test(file) && !isBrowserExtensionFile(file),
    signature: toJavaScriptSignature(callee, file),
  };
};
