export interface ParsedStackTrace extends StackException {
  causes: StackException[];
}

export interface StackException {
  frames: StackFrame[];
  title: string;
}

export interface StackFormat {
  languages: readonly string[];
  parse(sections: readonly StackSection[]): StackException[];
  split(lines: readonly StackLine[]): StackSection[];
}

export interface StackFrame {
  callee: null | string;
  column: null | number;
  file: string;
  inApp: boolean;
  line: null | number;
  raw: string;
  signature: string;
}

export interface StackLine {
  raw: string;
  text: string;
}

export interface StackSection {
  lines: readonly [StackLine, ...StackLine[]];
  start: number;
}
