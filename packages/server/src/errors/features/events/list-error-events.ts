import {
  type CursorPage,
  fetchCursorPage,
  type TelemetryContext,
} from "../../../platform/clickhouse";
import { ERROR_SUMMARY_COLUMNS } from "../../constants";
import type { ErrorOccurrenceSummary } from "./error-occurrence-summary-schema";
import { toErrorOccurrenceSummary } from "./to-error-occurrence-summary";

interface ListErrorEventsParams {
  context: TelemetryContext;
  cursor?: string | undefined;
  fingerprint: string;
  limit: number;
  projectId: string;
}

export const listErrorEvents = ({
  context,
  projectId,
  fingerprint,
  cursor,
  limit,
}: ListErrorEventsParams): Promise<CursorPage<ErrorOccurrenceSummary>> =>
  fetchCursorPage({
    read: (sql, parameters) => context.clickhouse.read(sql, parameters),
    projectIds: [projectId],
    predicates: [{ sql: "fingerprint = {fingerprint:String}", parameters: { fingerprint } }],
    cursor: cursor ?? null,
    table: "error_events",
    columns: ERROR_SUMMARY_COLUMNS,
    limit,
    mapper: toErrorOccurrenceSummary,
  });
