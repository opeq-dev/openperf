import { splitSections } from "../../libs/reader";
import type { StackFormat, StackFrame, StackLine } from "../../types";
import { GO_LIBRARY_PATH_PATTERN, GO_LOCATION_PATTERN } from "./constants";
import { readGoFunction } from "./read-go-function";

interface GoFrame {
  frame: StackFrame;
  isRecorder: boolean;
}

const readFrame = ({ raw, text }: StackLine, above: StackLine | undefined): GoFrame | null => {
  const match = GO_LOCATION_PATTERN.exec(text);

  if (!match) {
    return null;
  }

  const [, file = "", line] = match;
  const { callee, isRecorder, isStandard } = readGoFunction(above?.text ?? "");

  return {
    isRecorder,
    frame: {
      raw,
      callee,
      file,
      line: Number(line),
      column: null,
      inApp: !isStandard && !GO_LIBRARY_PATH_PATTERN.test(file),
      signature: callee ?? file,
    },
  };
};

export const goFormat: StackFormat = {
  languages: ["go"],
  split: (lines) => splitSections(lines, () => false),
  parse: (sections) => {
    return sections.map(({ lines }) => {
      const frames = lines.flatMap((line, index) => readFrame(line, lines[index - 1]) ?? []);
      const recorded = frames.findIndex(({ isRecorder }) => !isRecorder);

      return {
        title: "",
        frames: frames.slice(Math.max(recorded, 0)).map(({ frame }) => frame),
      };
    });
  },
};
