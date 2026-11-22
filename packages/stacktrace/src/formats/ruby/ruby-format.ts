import { splitSections } from "../../libs/reader";
import { toLocationSignature } from "../../libs/signature";
import type { StackFormat, StackFrame, StackLine } from "../../types";
import { RUBY_CALLER_PATTERN, RUBY_HEADER_PATTERN, RUBY_LIBRARY_PATTERN } from "./constants";

const readFrame = ({ raw, text }: StackLine): null | StackFrame => {
  const match = RUBY_HEADER_PATTERN.exec(text) ?? RUBY_CALLER_PATTERN.exec(text);

  if (!match) {
    return null;
  }

  const [, file = "", line, callee = null] = match;

  return {
    raw,
    callee,
    file,
    line: Number(line),
    column: null,
    inApp: !RUBY_LIBRARY_PATTERN.test(file),
    signature: toLocationSignature(callee ?? "", file),
  };
};

export const rubyFormat: StackFormat = {
  languages: ["ruby"],
  split: (lines) => splitSections(lines, ({ text }) => RUBY_HEADER_PATTERN.test(text)),
  parse: (sections) => {
    return sections.map(({ lines }) => ({
      title: RUBY_HEADER_PATTERN.exec(lines[0].text)?.[4] ?? "",
      frames: lines.flatMap((line) => readFrame(line) ?? []),
    }));
  },
};
