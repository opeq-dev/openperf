import { ATTR_TELEMETRY_SDK_LANGUAGE } from "@openperf/shared/attributes";
import { parseStackTrace } from "@openperf/stacktrace";

import type { ErrorEvent } from "../../models";

export const readErrorFrames = ({
  resourceAttributes,
  stack,
}: Pick<ErrorEvent, "resourceAttributes" | "stack">) => {
  return parseStackTrace(stack ?? "", resourceAttributes[ATTR_TELEMETRY_SDK_LANGUAGE]).frames;
};
