import { fromRow, readText, type Row } from "../../../platform/clickhouse";
import { HANDLED_VALUES } from "../../constants";
import {
  type ErrorOccurrenceSummary,
  errorOccurrenceSummarySchema,
} from "./error-occurrence-summary-schema";

export const toErrorOccurrenceSummary = (row: Row): ErrorOccurrenceSummary =>
  fromRow(errorOccurrenceSummarySchema, {
    ...row,
    handled: HANDLED_VALUES[readText(row.handled)],
  });
