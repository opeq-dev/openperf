import type { ClickhouseConnection, TableShape } from "@openperf/server/clickhouse";
import type { SourceMapResolver } from "@openperf/server/ingest";
import type { Database } from "@openperf/server/postgres";

import { HOUR_MS, type SeedPlatform, type SeedSignal } from "./constants";
import { generateBatch } from "./generate-batch";
import { normalizeBatch, writeBatch } from "./ingest";
import type { SeedHour } from "./list-seed-hours";
import type { SeedRates } from "./resolve-rates";
import type { SeedWindow } from "./resolve-window";
import type { Scenario, SeedProjects } from "./types";

interface SeedBatchParams {
  connection: ClickhouseConnection;
  database: Database;
  hours: readonly SeedHour[];
  platform: SeedPlatform;
  projects: SeedProjects;
  rates: SeedRates;
  resolver: null | SourceMapResolver;
  scenario: Scenario;
  shape: TableShape;
  silences: ReadonlyMap<string, number>;
  volume: number;
  wants: (signal: SeedSignal) => boolean;
  window: SeedWindow;
}

export const seedBatch = async (params: SeedBatchParams) => {
  const draft = generateBatch({ ...params, withLogs: params.wants("logs") });

  const normalized = normalizeBatch({
    draft,
    projects: params.projects,
    nowMs: (params.hours.at(-1)?.start.getTime() ?? params.window.to.getTime()) + HOUR_MS,
  });

  const written = await writeBatch({
    ...params,
    batch: {
      ...normalized,
      spans: params.wants("traces") ? normalized.spans : [],
      logs: params.wants("logs") ? normalized.logs : [],
      errors: params.wants("errors") ? normalized.errors : [],
    },
  });

  return {
    ...written,
    keys: new Map(
      [...written.fingerprints].flatMap(([errorId, fingerprint]) => {
        const key = draft.occurrences.get(errorId)?.definition.key;
        return key ? [[key, fingerprint] as const] : [];
      }),
    ),
  };
};
