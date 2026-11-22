import { severities, type Severity } from "@openperf/shared";
import { SeverityNumber } from "@opentelemetry/api";

import { parseInteger } from "../values";
import { severityFloors } from "./constants";

const severityAliases: Record<string, Severity> = {
  trace: "trace",
  debug: "debug",
  info: "info",
  warn: "warn",
  warning: "warn",
  error: "error",
  err: "error",
  fatal: "fatal",
  critical: "fatal",
};

const severityRange: { highest: number; lowest: number } = {
  lowest: SeverityNumber.TRACE,
  highest: SeverityNumber.FATAL4,
};

export const readSeverity = (value: number | undefined, text: string | undefined) => {
  const number = parseInteger(value) ?? SeverityNumber.UNSPECIFIED;

  if (number >= severityRange.lowest && number <= severityRange.highest) {
    return {
      severity: severities.findLast((severity) => number >= severityFloors[severity]) ?? "trace",
      severityNumber: number,
    };
  }

  const severity = severityAliases[(text ?? "").toLowerCase()] ?? "info";
  return { severity, severityNumber: severityFloors[severity] };
};
