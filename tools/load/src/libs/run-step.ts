import type { LoadTarget, StepPlan, StepResult } from "../types";
import { waitForStored } from "./clickhouse";
import { runK6 } from "./k6";
import { watchQueue } from "./queue";

interface RunStepParams {
  plan: StepPlan;
  target: LoadTarget;
}

export const runStep = async ({ plan, target }: RunStepParams): Promise<StepResult> => {
  const runId = crypto.randomUUID();
  const stopWatching = watchQueue({ url: target.ingestUrl, detail: "queues" });
  const stopWatchingErrors =
    target.workerErrorsUrl === null
      ? () => null
      : watchQueue({ url: target.workerErrorsUrl, detail: "errorIntake" });
  const metrics = await runK6({ plan, runId, target });

  const accepted = {
    spans: metrics.load_accepted_spans.values.count,
    logs: metrics.load_accepted_logs.values.count,
    errors: metrics.load_accepted_errors.values.count,
  };

  const { drainMs, stored } = await waitForStored({
    accepted,
    clickhouse: target.clickhouse,
    runId,
  });

  return {
    plan,
    accepted,
    stored,
    drainMs,
    peak: stopWatching(),
    errorIntakePeak: stopWatchingErrors(),
    shed: metrics.load_shed_requests.values.count,
    failed: metrics.load_failed_requests.values.count,
    dropped: metrics.dropped_iterations.values.count,
    latencyMs: {
      p50: metrics.load_accepted_duration.values.med,
      p95: metrics.load_accepted_duration.values["p(95)"],
      p99: metrics.load_accepted_duration.values["p(99)"],
    },
  };
};
