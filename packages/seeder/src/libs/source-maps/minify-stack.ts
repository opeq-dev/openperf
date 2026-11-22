import { parseJavaScriptStackTrace } from "@openperf/stacktrace/javascript";

import { TEMPLATE_ORIGIN } from "./constants";
import { getBundlePath } from "./get-bundle-path";
import { toFrameKey } from "./to-frame-key";
import type { SourceBundle } from "./types";

interface MinifyStackParams {
  bundle: SourceBundle;
  origin: string;
  stack: string;
  version: string;
}

export const minifyStack = ({ bundle, origin, stack, version }: MinifyStackParams): string =>
  parseJavaScriptStackTrace(stack)
    .frames.reduce((minified, frame) => {
      const target = bundle.get(toFrameKey(frame));

      return target
        ? minified.replace(
            frame.raw,
            `    at ${target.minified} (${origin}/${getBundlePath(version)}:1:${target.target + 1})`,
          )
        : minified;
    }, stack)
    .replaceAll(TEMPLATE_ORIGIN, origin);
