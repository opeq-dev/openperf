import type { AuditActor } from "@openperf/server/audit";
import type { ClickhouseConnection, TableShape } from "@openperf/server/clickhouse";
import type { SourceMapResolver } from "@openperf/server/ingest";
import type { Database } from "@openperf/server/postgres";

import { DAY_MS, HOUR_MS, type SeedPlatform, type SeedSignal } from "./constants";
import { listSeedHours, type SeedHour } from "./list-seed-hours";
import type { SeedRates } from "./resolve-rates";
import type { SeedWindow } from "./resolve-window";
import { seedBatch } from "./seed-batch";
import { applyTriageAction, type TriageAction } from "./triage";
import type { Scenario, SeedProgress, SeedProjects } from "./types";

interface ListSeedBatchesParams {
  cuts: readonly number[];
  hours: readonly SeedHour[];
}

const listSeedBatches = ({ cuts, hours }: ListSeedBatchesParams): SeedHour[][] => {
  const fromMs = hours[0]?.start.getTime() ?? 0;
  const starts = new Set(
    cuts.map((cut) => fromMs + Math.floor((cut - fromMs) / HOUR_MS) * HOUR_MS),
  );

  const openings = hours.flatMap((hour, index) =>
    index === 0 ||
    (hour.start.getTime() - fromMs) % DAY_MS === 0 ||
    starts.has(hour.start.getTime())
      ? [index]
      : [],
  );

  return openings.map((start, position) => hours.slice(start, openings[position + 1]));
};

interface SeedTimelineParams {
  author: AuditActor;
  connection: ClickhouseConnection;
  database: Database;
  onProgress?: ((progress: SeedProgress) => void) | undefined;
  organizationId: string;
  platform: SeedPlatform;
  projects: SeedProjects;
  rates: SeedRates;
  resolver: null | SourceMapResolver;
  scenario: Scenario;
  shape: TableShape;
  triage: readonly TriageAction[];
  volume: number;
  wants: (signal: SeedSignal) => boolean;
  window: SeedWindow;
}

export const seedTimeline = async (params: SeedTimelineParams) => {
  const batches = listSeedBatches({
    hours: listSeedHours(params.window),
    cuts: params.triage.map((action) => action.atMs),
  });

  const silences = new Map(
    params.triage
      .filter((action) => action.silences)
      .flatMap((action) => action.keys.map((key) => [key, action.atMs] as const)),
  );

  const totals = { spans: 0, errors: 0, logs: 0, resolved: 0, ignored: 0 };
  const fingerprints = new Map<string, string>();
  const pending = [...params.triage];

  for (const [index, hours] of batches.entries()) {
    const from = hours[0]?.start ?? params.window.from;
    const to = new Date((hours.at(-1)?.start.getTime() ?? from.getTime()) + HOUR_MS);
    const written = await seedBatch({ ...params, hours, silences });

    written.keys.forEach((fingerprint, key) => fingerprints.set(key, fingerprint));
    totals.spans += written.spans;
    totals.errors += written.errors;
    totals.logs += written.logs;

    const due = pending.filter((action) => action.atMs <= to.getTime());
    pending.splice(0, due.length);

    for (const action of due) {
      const changed = await applyTriageAction({
        ...params,
        action,
        fingerprints,
        projectIds: Object.values(params.projects),
      });
      totals[action.status === "ignored" ? "ignored" : "resolved"] += changed.length;
    }

    params.onProgress?.({
      type: "batch",
      batch: index + 1,
      batches: batches.length,
      from,
      to,
      spans: written.spans,
      errors: written.errors,
      logs: written.logs,
    });
  }

  return { ...totals, fingerprints, groups: new Set(fingerprints.values()).size };
};
