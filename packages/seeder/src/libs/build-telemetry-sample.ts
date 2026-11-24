import { faker } from "@faker-js/faker/locale/en";

import { attachErrors } from "./attach-errors";
import { buildScenario } from "./build-scenario";
import { MINUTE_MS } from "./constants";
import { createOccurrence } from "./create-occurrence";
import { createServerTransaction } from "./create-server-transaction";
import { generateLogs } from "./generate-logs";
import { requireDefined } from "./require-defined";
import type { SampleErrorOverrides, TelemetryDraft } from "./types";

interface BuildTelemetrySampleParams {
  at?: Date | undefined;
  environment?: string | undefined;
  error?: SampleErrorOverrides | undefined;
  projectId: string;
  seed?: string | undefined;
  version?: string | undefined;
}

export const buildTelemetrySample = ({
  at = new Date(),
  environment = "production",
  error = {},
  projectId,
  seed = `${projectId}:${at.toISOString()}`,
  version,
}: BuildTelemetrySampleParams): { draft: TelemetryDraft; traceId: string } => {
  faker.seed(Bun.hash.crc32(seed));
  const window = { from: new Date(at.getTime() - 60 * MINUTE_MS), to: at };
  const built = buildScenario({ volume: 1, platform: "server", window });

  const scenario = version
    ? {
        ...built,
        releases: [{ version, releaseVersion: version, deployedAt: window.from }],
      }
    : built;

  const template = requireDefined(
    scenario.errors.find(
      (item) =>
        item.platform === "server" && item.handled === false && item.level === "error" && item.tie,
    ),
    "The scenario has no server error tied to a route",
  );
  const route = requireDefined(
    scenario.serverRoutes.find(
      (item) => `${item.method} ${item.route}` === template.tie?.transaction,
    ),
    "The scenario has no server error tied to a route",
  );

  const transaction = createServerTransaction({
    scenario,
    route,
    environment,
    user: null,
    start: new Date(at.getTime() - MINUTE_MS),
    incident: false,
  });

  const definition = Object.assign({}, template, {
    type: error.type ?? template.type,
    handled: error.handled ?? template.handled,
  });

  const occurrence = Object.assign(
    createOccurrence({ definition, moment: window.from, sample: transaction.sample }),
    {
      ...(error.message === undefined ? {} : { message: error.message }),
      ...(error.stack === undefined ? {} : { stack: error.stack }),
    },
  );

  const attached = attachErrors({
    occurrences: [occurrence],
    samples: [transaction.sample],
    spans: transaction.spans,
    scenario,
  });

  return {
    traceId: transaction.sample.traceId,
    draft: {
      spans: attached.spans,
      logs: [
        ...attached.logs,
        ...generateLogs({
          scenario,
          hours: [],
          volume: 1,
          samples: attached.samples,
          failures: attached.thrown,
          platform: "server",
        }),
      ],
      occurrences: new Map([[occurrence.errorId, occurrence]]),
    },
  };
};
