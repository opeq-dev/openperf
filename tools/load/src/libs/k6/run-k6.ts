import { z } from "zod";

import {
  ARTIFACTS_DIRECTORY,
  ITEM_ATTRIBUTE,
  K6_INGEST_SCRIPT,
  RUN_ATTRIBUTE,
} from "../../constants";
import type { LoadTarget, StepPlan } from "../../types";
import { buildErrorKinds } from "../errors";
import { runK6Script } from "./run-k6-script";

const counter = z
  .object({ values: z.object({ count: z.number() }) })
  .default({ values: { count: 0 } });

const summarySchema = z.object({
  metrics: z.object({
    load_accepted_spans: counter,
    load_accepted_logs: counter,
    load_accepted_errors: counter,
    load_shed_requests: counter,
    load_failed_requests: counter,
    dropped_iterations: counter,
    load_accepted_duration: z
      .object({
        values: z.object({ med: z.number(), "p(95)": z.number(), "p(99)": z.number() }),
      })
      .default({ values: { med: 0, "p(95)": 0, "p(99)": 0 } }),
  }),
});

interface RunK6Params {
  plan: StepPlan;
  runId: string;
  target: LoadTarget;
}

export const runK6 = async ({ plan, runId, target }: RunK6Params) => {
  const errorKindsPath = `${ARTIFACTS_DIRECTORY}/error-kinds.json`;

  await Bun.write(errorKindsPath, JSON.stringify(buildErrorKinds()));

  return summarySchema.parse(
    await runK6Script({
      script: K6_INGEST_SCRIPT,
      variables: {
        LOAD_INGEST_URL: target.ingestUrl,
        LOAD_PROJECT_KEY: target.projectKey,
        LOAD_RATE: plan.rate,
        LOAD_ERROR_RATE: plan.errorRate,
        LOAD_DURATION_SECONDS: plan.durationSeconds,
        LOAD_BATCH: plan.batch,
        LOAD_RUN_ID: runId,
        LOAD_RUN_ATTRIBUTE: RUN_ATTRIBUTE,
        LOAD_ITEM_ATTRIBUTE: ITEM_ATTRIBUTE,
        LOAD_ERROR_KINDS_PATH: errorKindsPath,
      },
    }),
  ).metrics;
};
