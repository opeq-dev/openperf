import { errorEvent, type ErrorEvent } from "../../../otlp";
import { fromRow, readText, type Row } from "../../../platform/clickhouse";
import { HANDLED_VALUES } from "../../constants";

export const toErrorOccurrence = (row: Row): ErrorEvent =>
  fromRow(errorEvent, {
    ...row,
    handled: HANDLED_VALUES[readText(row.handled)],
    breadcrumbs: row.breadcrumbs ? JSON.parse(readText(row.breadcrumbs)) : [],
  });
