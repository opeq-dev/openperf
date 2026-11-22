import { LINE_MAX_LENGTH } from "./constants";
import { stackFormats } from "./formats/stack-formats";
import { keepOuterLines, readStackTrace, toParsedStackTrace } from "./libs/reader";

export interface LimitStackTraceParams {
  headLines: number;
  language?: string | undefined;
  maxCauses: number;
  maxLines: number;
  stack: string;
  tailLines: number;
}

export const limitStackTrace = ({
  headLines,
  language,
  maxCauses,
  maxLines,
  stack,
  tailLines,
}: LimitStackTraceParams) => {
  const reading = readStackTrace({
    formats: stackFormats,
    language,
    stack: keepOuterLines(stack, maxLines),
    trim: (sections) => {
      return sections.slice(0, 1 + maxCauses).map((section) => {
        const [first = section.lines[0], ...rest] =
          section.lines.length > headLines + tailLines
            ? section.lines.slice(0, headLines).concat(section.lines.slice(-tailLines))
            : section.lines;

        return { start: section.start, lines: [first, ...rest] };
      });
    },
  });

  const lines = reading.sections
    .toSorted((left, right) => left.start - right.start)
    .flatMap((section) => section.lines);

  const limited = lines.map(({ raw }) => raw.slice(0, LINE_MAX_LENGTH)).join("\n");

  return {
    stack: limited,
    trace: toParsedStackTrace(
      lines.some(({ raw }) => raw.length > LINE_MAX_LENGTH)
        ? readStackTrace({ formats: stackFormats, language, stack: limited })
        : reading,
    ),
  };
};
