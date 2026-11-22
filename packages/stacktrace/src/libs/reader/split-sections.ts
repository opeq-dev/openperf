import type { StackLine, StackSection } from "../../types";

interface OpenSection {
  lines: [StackLine, ...StackLine[]];
  start: number;
}

export const splitSections = (
  lines: readonly StackLine[],
  startsSection: (line: StackLine) => boolean,
): StackSection[] => {
  return lines.reduce<OpenSection[]>((sections, line) => {
    const current = sections.at(-1);

    if (!current || startsSection(line)) {
      sections.push({ start: current ? current.start + current.lines.length : 0, lines: [line] });
    } else {
      current.lines.push(line);
    }

    return sections;
  }, []);
};
