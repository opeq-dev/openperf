import { splitSections } from "../../libs/reader";
import { toLocationSignature } from "../../libs/signature";
import type { StackFormat, StackFrame, StackLine } from "../../types";
import { PYTHON_FRAME_PATTERN, PYTHON_LIBRARY_PATTERN, PYTHON_TRACEBACK_HEADER } from "./constants";

const readFrame = ({ raw, text }: StackLine): null | StackFrame => {
  const match = PYTHON_FRAME_PATTERN.exec(text);

  if (!match) {
    return null;
  }

  const [, file = "", line, callee = ""] = match;

  return {
    raw,
    callee,
    file,
    line: Number(line),
    column: null,
    inApp: !PYTHON_LIBRARY_PATTERN.test(file),
    signature: toLocationSignature(callee, file),
  };
};

export const pythonFormat: StackFormat = {
  languages: ["python"],
  split: (lines) => {
    return splitSections(lines, ({ text }) => text === PYTHON_TRACEBACK_HEADER).toReversed();
  },
  parse: (sections) => {
    return sections.map(({ lines }) => {
      const frames = lines.map((line) => readFrame(line));

      return {
        title:
          lines
            .slice(frames.findLastIndex((frame) => frame !== null) + 1)
            .find(({ text }) => /^\S/u.test(text) && text !== PYTHON_TRACEBACK_HEADER)?.text ?? "",
        frames: frames.filter((frame) => frame !== null).toReversed(),
      };
    });
  },
};
