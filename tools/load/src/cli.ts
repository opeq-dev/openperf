import { mkdir } from "node:fs/promises";
import { parseArgs } from "node:util";

import { z } from "zod";

import { ARTIFACTS_DIRECTORY } from "./constants";
import { externalTarget } from "./environment";
import { listApiProblems, runApiStep } from "./libs/api";
import { buildRampRates } from "./libs/build-ramp-rates";
import { listStepProblems } from "./libs/list-step-problems";
import { buildApiReport, buildReport } from "./libs/report";
import { runStep } from "./libs/run-step";
import { openStackApi, startStack, stopStack } from "./libs/stack";
import { sendLargeTrace } from "./libs/trace";
import type { LoadTarget, StepPlan, StepResult } from "./types";

const count = z.coerce.number().int().min(1);

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    rate: { type: "string", default: "50" },
    "max-rate": { type: "string", default: "800" },
    duration: { type: "string", default: "30" },
    batch: { type: "string", default: "10" },
    errors: { type: "string", default: "0" },
  },
});

const options = z
  .object({
    scenario: z.enum(["steady", "ramp", "api"]),
    rate: count,
    "max-rate": count,
    duration: count,
    batch: count,
    errors: z.coerce.number().int().min(0),
  })
  .parse({ ...values, scenario: positionals[0] });

if (!Bun.which("k6")) {
  throw new Error("k6 is not installed. See https://grafana.com/docs/k6/latest/set-up/install-k6/");
}

interface RunStepsParams {
  plans: readonly StepPlan[];
  target: LoadTarget;
}

const runSteps = async ({ plans, target }: RunStepsParams): Promise<StepResult[]> => {
  const [plan, ...rest] = plans;

  if (!plan) {
    return [];
  }

  console.log(
    `Sending ${plan.rate} requests/s per signal and ${plan.errorRate} error requests/s for ${plan.durationSeconds} s...`,
  );
  const result = await runStep({ plan, target });

  return listStepProblems(result).length > 0
    ? [result]
    : [result, ...(await runSteps({ plans: rest, target }))];
};

const runIngest = async (target: LoadTarget) => {
  const results = await runSteps({
    target,
    plans: (options.scenario === "ramp"
      ? buildRampRates({ rate: options.rate, maxRate: options["max-rate"] })
      : [options.rate]
    ).map((rate) => ({
      rate,
      errorRate: (options.errors * rate) / options.rate,
      durationSeconds: options.duration,
      batch: options.batch,
    })),
  });

  return {
    results,
    report: buildReport(results),
    failed:
      options.scenario === "steady" &&
      results.some((result) => listStepProblems(result).length > 0),
  };
};

const runApi = async (target: LoadTarget) => {
  const api = externalTarget ? externalTarget.readApi() : await openStackApi(target.projectKey);

  console.log("Sending a trace with as many spans as the API returns...");
  await sendLargeTrace(target);
  console.log(`Opening ${options.rate} pages/s for ${options.duration} s...`);
  const result = await runApiStep({
    api,
    target,
    plan: { rate: options.rate, durationSeconds: options.duration },
  });

  return {
    results: result,
    report: buildApiReport(result),
    failed: listApiProblems(result).length > 0,
  };
};

await mkdir(ARTIFACTS_DIRECTORY, { recursive: true });

try {
  const target = externalTarget
    ? {
        ingestUrl: externalTarget.LOAD_INGEST_URL,
        workerErrorsUrl: externalTarget.LOAD_WORKER_ERRORS_URL ?? null,
        projectKey: externalTarget.LOAD_PROJECT_KEY,
        clickhouse: {
          url: externalTarget.LOAD_CLICKHOUSE_URL,
          database: externalTarget.LOAD_CLICKHOUSE_DATABASE,
          user: externalTarget.LOAD_CLICKHOUSE_USER,
          password: externalTarget.LOAD_CLICKHOUSE_PASSWORD,
        },
      }
    : await startStack();

  const { failed, report, results } = await (options.scenario === "api"
    ? runApi(target)
    : runIngest(target));

  await Bun.write(`${ARTIFACTS_DIRECTORY}/report.md`, report);
  await Bun.write(`${ARTIFACTS_DIRECTORY}/report.json`, JSON.stringify(results, null, 2));
  console.log(`\n${report}`);

  process.exitCode = failed ? 1 : 0;
} finally {
  if (!externalTarget) {
    await stopStack();
  }
}
