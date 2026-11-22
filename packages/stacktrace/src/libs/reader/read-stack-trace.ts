import type { StackFormat, StackSection } from "../../types";
import { splitSections } from "./split-sections";
import { toStackLines } from "./to-stack-lines";
import type { StackReading } from "./types";

export interface ReadStackTraceParams {
  formats: readonly StackFormat[];
  language?: string | undefined;
  stack: string;
  trim?: (sections: StackSection[]) => StackSection[];
}

const countFrames = ({ exceptions }: StackReading) => {
  return exceptions.reduce((count, exception) => count + exception.frames.length, 0);
};

export const readStackTrace = ({
  formats,
  language,
  stack,
  trim = (sections) => sections,
}: ReadStackTraceParams) => {
  const lines = toStackLines(stack);

  return formats
    .filter((format) => language === undefined || format.languages.includes(language))
    .map((format): StackReading => {
      const sections = trim(format.split(lines));
      return { sections, exceptions: format.parse(sections) };
    })
    .reduce<StackReading>(
      (best, reading) => (countFrames(reading) > countFrames(best) ? reading : best),
      { sections: trim(splitSections(lines, () => false)), exceptions: [] },
    );
};
