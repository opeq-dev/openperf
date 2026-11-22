import { attachErrors } from "./attach-errors";
import type { SeedPlatform } from "./constants";
import { generateErrors } from "./generate-errors";
import { generateLogs } from "./generate-logs";
import { generateTraffic } from "./generate-traffic";
import type { SeedHour } from "./list-seed-hours";
import type { SeedRates } from "./resolve-rates";
import type { SeedWindow } from "./resolve-window";
import type { Scenario, TelemetryDraft } from "./types";

interface GenerateBatchParams {
  hours: readonly SeedHour[];
  platform: SeedPlatform;
  rates: SeedRates;
  scenario: Scenario;
  silences: ReadonlyMap<string, number>;
  volume: number;
  window: SeedWindow;
  withLogs: boolean;
}

export const generateBatch = (params: GenerateBatchParams): TelemetryDraft => {
  const traffic = generateTraffic(params);
  const samples = [...traffic.transactions, ...traffic.pageViews];
  const occurrences = generateErrors({ ...params, samples });

  const attached = attachErrors({
    occurrences,
    samples,
    spans: traffic.spans,
    scenario: params.scenario,
  });

  return {
    spans: attached.spans,
    logs: [
      ...attached.logs,
      ...(params.withLogs
        ? generateLogs({ ...params, samples: attached.samples, failures: attached.thrown })
        : []),
    ],
    occurrences: new Map(occurrences.map((occurrence) => [occurrence.errorId, occurrence])),
  };
};
