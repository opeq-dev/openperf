import { parseJavaScriptStackTrace } from "@openperf/stacktrace/javascript";
import { unique } from "radashi";

import type { ErrorDefinition } from "../types";
import { APP_SOURCE_ROOT, BUNDLE_COLUMN_STEP } from "./constants";
import { toFrameKey } from "./to-frame-key";
import type { BundleFrame, SourceBundle } from "./types";

const toMinifiedName = (index: number): string =>
  index < 26
    ? String.fromCodePoint(97 + index)
    : `${toMinifiedName(Math.floor(index / 26) - 1)}${String.fromCodePoint(97 + (index % 26))}`;

export const buildSourceBundle = (errors: readonly ErrorDefinition[]): SourceBundle => {
  const frames = unique(
    errors
      .filter((definition) => definition.platform === "browser")
      .flatMap((definition) => parseJavaScriptStackTrace(definition.stack).frames)
      .filter((frame) => frame.file.startsWith(APP_SOURCE_ROOT) && frame.line !== null),
    (frame) => toFrameKey(frame),
  );

  return new Map(
    frames.map((frame, index): [string, BundleFrame] => [
      toFrameKey(frame),
      {
        callee: frame.callee ?? "<anonymous>",
        source: frame.file.slice(APP_SOURCE_ROOT.length),
        line: frame.line ?? 1,
        column: Math.max(0, (frame.column ?? 1) - 1),
        minified: toMinifiedName(index),
        target: index * BUNDLE_COLUMN_STEP,
      },
    ]),
  );
};
