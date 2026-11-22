import { parseStackTrace, type StackFrame } from "@openperf/stacktrace";

import { groupStackFrames } from "./groupStackFrames";

export interface ListStackItemsParams {
  collapseLibraries: boolean;
  language: string | undefined;
  stack: string;
}

type StackItem =
  | { count: number; key: string; kind: "library" }
  | { frame: StackFrame; key: string; kind: "frame" }
  | { key: string; kind: "cause"; title: string };

export const listStackItems = ({
  collapseLibraries,
  language,
  stack,
}: ListStackItemsParams): StackItem[] => {
  const trace = parseStackTrace(stack, language);

  return [trace, ...trace.causes].flatMap((exception, sectionIndex): StackItem[] => {
    const items = collapseLibraries
      ? groupStackFrames(exception.frames)
      : exception.frames.map((frame, index) => ({ kind: "frame" as const, frame, index }));

    const title: StackItem[] =
      sectionIndex === 0
        ? []
        : [{ kind: "cause", key: String(sectionIndex), title: exception.title }];

    return title.concat(
      items.map((item) => Object.assign({}, item, { key: `${sectionIndex}:${item.index}` })),
    );
  });
};
