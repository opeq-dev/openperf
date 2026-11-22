import { splitSections } from "../../libs/reader";
import type { StackFormat, StackLine } from "../../types";
import { JAVASCRIPT_CAUSE_PREFIX } from "./constants";
import { readJavaScriptFrame } from "./read-javascript-frame";

const readTitle = (head: StackLine) => {
  if (readJavaScriptFrame(head)) {
    return "";
  }

  return head.text.startsWith(JAVASCRIPT_CAUSE_PREFIX)
    ? head.text.slice(JAVASCRIPT_CAUSE_PREFIX.length)
    : head.text;
};

export const javascriptFormat: StackFormat = {
  languages: ["nodejs", "webjs"],
  split: (lines) => splitSections(lines, ({ text }) => text.startsWith(JAVASCRIPT_CAUSE_PREFIX)),
  parse: (sections) => {
    return sections.map(({ lines }) => ({
      title: readTitle(lines[0]),
      frames: lines.flatMap((line) => readJavaScriptFrame(line) ?? []),
    }));
  },
};
