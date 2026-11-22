import { errorEvent, type ErrorEvent } from "../../../otlp";
import { toRow } from "../../../platform/clickhouse";

const handledValues = { true: "handled", false: "unhandled", null: "unknown" } as const;

export const serializeError = (error: ErrorEvent) => ({
  ...toRow(errorEvent, error),
  handled: handledValues[`${error.handled}`],
  breadcrumbs: error.breadcrumbs.length > 0 ? JSON.stringify(error.breadcrumbs) : "",
});
