import { type ClickhouseConnection, TableShape } from "@openperf/server/clickhouse";
import { observeErrorGroups } from "@openperf/server/errors";
import { processErrorIntake, type SourceMapResolver } from "@openperf/server/ingest";
import { serializeLog } from "@openperf/server/logs";
import type { Database } from "@openperf/server/postgres";
import { serializeSpan } from "@openperf/server/traces";
import { OPENPERF_ATTR } from "@openperf/shared/attributes";
import { z } from "zod";

import { insertChunked } from "../insert-chunked";
import type { NormalizedBatch, WrittenBatch } from "./types";

const SYMBOLICATION_TIMEOUT_MS = 10_000;

const eventRow = z.object({
  fingerprint: z.string(),
  attributes: z.record(z.string(), z.string()),
});

interface WriteBatchParams {
  batch: NormalizedBatch;
  connection: ClickhouseConnection;
  database: Database;
  projectId: string;
  resolver: null | SourceMapResolver;
  shape?: TableShape | undefined;
}

export const writeBatch = async (params: WriteBatchParams): Promise<WrittenBatch> => {
  const shape = params.shape ?? new TableShape(params.connection);
  const groups = new Map<string, WrittenBatch["groups"][number]>();

  const prepared = await processErrorIntake({
    rows: params.batch.errors.map((error) =>
      Object.assign({}, error, { projectId: params.projectId }),
    ),
    resolver: params.resolver,
    signal: AbortSignal.timeout(SYMBOLICATION_TIMEOUT_MS * 6),
    timeoutMs: SYMBOLICATION_TIMEOUT_MS,
    fold: async (observations) => {
      const folded = await observeErrorGroups({
        database: params.database,
        observations,
        publishSignals: () => Promise.resolve(),
      });
      folded.forEach((group, key) => groups.set(key, group));
      return folded;
    },
  });

  const token = crypto.randomUUID();

  const insert = (table: string, rows: readonly Record<string, unknown>[]) =>
    insertChunked({ connection: params.connection, shape, table, rows, token });

  await Promise.all([
    insert(
      "spans",
      params.batch.spans.map((span) => serializeSpan({ ...span, projectId: params.projectId })),
    ),
    insert(
      "logs",
      params.batch.logs.map((log) => serializeLog({ ...log, projectId: params.projectId })),
    ),
    ...prepared.map((item) => insert(item.table, item.rows)),
  ]);

  const events = prepared.find((item) => item.table === "error_events")?.rows ?? [];

  return {
    fingerprints: new Map(
      events.flatMap((row) => {
        const parsed = eventRow.safeParse(row);
        return parsed.success
          ? [
              [
                parsed.data.attributes[OPENPERF_ATTR.errorId] ?? "",
                parsed.data.fingerprint,
              ] as const,
            ]
          : [];
      }),
    ),
    spans: params.batch.spans.length,
    logs: params.batch.logs.length,
    errors: events.length,
    groups: [...groups.values()],
  };
};
