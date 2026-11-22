import type { AuditActor } from "@openperf/server/audit";
import type { ClickhouseConnection, TableShape } from "@openperf/server/clickhouse";
import type { Database } from "@openperf/server/postgres";

import { attachErrors } from "../attach-errors";
import { MINUTE_MS } from "../constants";
import { createOccurrence } from "../create-occurrence";
import { normalizeBatch, writeBatch } from "../ingest";
import type { SeedWindow } from "../resolve-window";
import type { Scenario, SeedProjects } from "../types";
import { applyTriageAction } from "./apply-triage-action";
import { REGRESSED_KEY } from "./constants";

interface StageRegressionParams {
  author: AuditActor;
  connection: ClickhouseConnection;
  database: Database;
  fingerprints: ReadonlyMap<string, string>;
  organizationId: string;
  projects: SeedProjects;
  scenario: Scenario;
  shape: TableShape;
  window: SeedWindow;
}

export const stageRegression = async (
  params: StageRegressionParams,
): Promise<{ fingerprint: null | string; regressed: boolean }> => {
  const definition = params.scenario.errors.find((item) => item.key === REGRESSED_KEY);
  const toMs = params.window.to.getTime();

  if (!definition) {
    return { fingerprint: null, regressed: false };
  }

  const emit = async (atMs: number) => {
    const occurrence = createOccurrence({ definition, moment: new Date(atMs), sample: null });

    const written = await writeBatch({
      ...params,
      resolver: null,
      batch: normalizeBatch({
        projects: params.projects,
        nowMs: toMs,
        draft: {
          spans: [],
          logs: attachErrors({
            occurrences: [occurrence],
            samples: [],
            spans: [],
            scenario: params.scenario,
          }).logs,
          occurrences: new Map([[occurrence.errorId, occurrence]]),
        },
      }),
    });

    return written.fingerprints.get(occurrence.errorId) ? written : null;
  };

  const fingerprint =
    params.fingerprints.get(REGRESSED_KEY) ??
    [...((await emit(toMs - 30 * MINUTE_MS))?.fingerprints.values() ?? [])][0];

  if (!fingerprint) {
    return { fingerprint: null, regressed: false };
  }

  await applyTriageAction({
    ...params,
    projectIds: Object.values(params.projects),
    fingerprints: new Map([[REGRESSED_KEY, fingerprint]]),
    action: {
      atMs: toMs - 10 * MINUTE_MS,
      keys: [REGRESSED_KEY],
      status: "resolved",
      silences: false,
    },
  });

  const regression = await emit(toMs - 2 * MINUTE_MS);
  return {
    fingerprint,
    regressed: regression?.groups.some((group) => group.status === "regressed") ?? false,
  };
};
