import { unique } from "radashi";

import {
  ERROR_GROUPS_TABLE,
  type FoldErrorGroups,
  getGroupKey,
  serializeError,
  toErrorGroupRow,
  toErrorObservation,
} from "../../../errors";
import { errorEvent } from "../../../otlp";
import type { Row } from "../../../platform/clickhouse";
import { logger } from "../../../platform/logging";
import type { PreparedRows } from "../queue";
import { type SourceMapResolver, symbolicateErrors } from "../source-map";

const log = logger.child({ module: "error-intake" });

interface ProcessErrorIntakeParams {
  fold: FoldErrorGroups;
  resolver: null | SourceMapResolver;
  rows: readonly Row[];
  signal: AbortSignal;
  timeoutMs: number;
}

export const processErrorIntake = async (
  params: ProcessErrorIntakeParams,
): Promise<PreparedRows[]> => {
  const events = params.rows.flatMap((row) => {
    const parsed = errorEvent.safeParse(row);

    if (!parsed.success) {
      log.error({ err: parsed.error }, "Skipped a malformed error intake row");
      return [];
    }

    return [parsed.data];
  });

  const symbolicated = (
    await Promise.all(
      unique(events.map((event) => event.projectId)).map(async (projectId) =>
        (
          await symbolicateErrors({
            projectId,
            errors: events.filter((event) => event.projectId === projectId),
            resolver: params.resolver,
            timeoutMs: params.timeoutMs,
          })
        ).map((error) => Object.assign({}, error, { projectId })),
      ),
    )
  ).flat();

  params.signal.throwIfAborted();

  const groups = await params.fold(
    symbolicated.map((error) => toErrorObservation({ projectId: error.projectId, error })),
  );

  return [
    {
      table: ERROR_GROUPS_TABLE,
      rows: [...groups.values()].map((group) => toErrorGroupRow(group)),
    },
    {
      table: "error_events",
      rows: symbolicated
        .filter((error) => {
          const status = groups.get(getGroupKey(error.projectId, error.fingerprint))?.status;
          return status !== undefined && status !== "ignored";
        })
        .map((error) => serializeError(error)),
    },
  ];
};
