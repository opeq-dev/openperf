import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import type { Severity } from "@openperf/shared";

export const severityLabels: Record<Severity, MessageDescriptor> = {
  trace: msg`Trace`,
  debug: msg`Debug`,
  info: msg`Info`,
  warn: msg`Warn`,
  error: msg`Error`,
  fatal: msg`Fatal`,
};

export const severityTones: Record<Severity, "debug" | "error" | "fatal" | "info" | "warning"> = {
  trace: "debug",
  debug: "debug",
  info: "info",
  warn: "warning",
  error: "error",
  fatal: "fatal",
};
