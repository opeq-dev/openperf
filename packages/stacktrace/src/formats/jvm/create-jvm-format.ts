import { splitSections } from "../../libs/reader";
import type { StackException, StackFormat, StackLine } from "../../types";
import {
  JVM_CAUSE_PREFIX,
  JVM_FRAME_PATTERN,
  JVM_SHARED_FRAMES_PATTERN,
  JVM_SUPPRESSED_PATTERN,
} from "./constants";
import { readJvmFrame } from "./read-jvm-frame";
import type { JvmDialect } from "./types";

const readTitle = ({ text }: StackLine) => {
  if (JVM_FRAME_PATTERN.test(text)) {
    return "";
  }

  return text.startsWith(JVM_CAUSE_PREFIX) ? text.slice(JVM_CAUSE_PREFIX.length) : text;
};

export const createJvmFormat = (dialect: JvmDialect): StackFormat => ({
  languages: dialect.languages,
  split: (lines) => splitSections(lines, ({ text }) => text.startsWith(JVM_CAUSE_PREFIX)),
  parse: (sections) => {
    return sections.reduce<StackException[]>((exceptions, { lines }) => {
      const suppressed = lines.findIndex(({ text }) => JVM_SUPPRESSED_PATTERN.test(text));
      const own = suppressed === -1 ? lines : lines.slice(0, suppressed);
      const shared = Number(
        own.map(({ text }) => JVM_SHARED_FRAMES_PATTERN.exec(text)?.[1]).find(Boolean) ?? 0,
      );

      exceptions.push({
        title: readTitle(lines[0]),
        frames: own
          .flatMap(({ raw, text }) => {
            const [, name, location] = JVM_FRAME_PATTERN.exec(text) ?? [];

            return name === undefined || location === undefined
              ? []
              : [readJvmFrame({ dialect, location, name, raw })];
          })
          .concat(shared > 0 ? (exceptions.at(-1)?.frames.slice(-shared) ?? []) : []),
      });

      return exceptions;
    }, []);
  },
});
