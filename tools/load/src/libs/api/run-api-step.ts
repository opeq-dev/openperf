import { z } from "zod";

import { K6_API_SCRIPT, LARGE_TRACE_NAME } from "../../constants";
import type { ApiPlan, ApiResult, ApiTarget, LoadTarget } from "../../types";
import { runK6Script } from "../k6";
import { readEndpointResults } from "./read-endpoint-results";

const summarySchema = z.object({
  metrics: z.record(z.string(), z.object({ values: z.record(z.string(), z.number()) })),
});

interface RunApiStepParams {
  api: ApiTarget;
  plan: ApiPlan;
  target: LoadTarget;
}

export const runApiStep = async ({ api, plan, target }: RunApiStepParams): Promise<ApiResult> => {
  const { metrics } = summarySchema.parse(
    await runK6Script({
      script: K6_API_SCRIPT,
      variables: {
        LOAD_API_URL: api.apiUrl,
        LOAD_API_COOKIE: api.cookie,
        LOAD_ORGANIZATION_ID: api.organizationId,
        LOAD_PROJECT_KEY: target.projectKey,
        LOAD_RATE: plan.rate,
        LOAD_DURATION_SECONDS: plan.durationSeconds,
        LOAD_LARGE_TRACE_NAME: LARGE_TRACE_NAME,
      },
    }),
  );

  return {
    plan,
    endpoints: readEndpointResults(metrics),
    limited: metrics.load_api_limited?.values.count ?? 0,
    dropped: metrics.dropped_iterations?.values.count ?? 0,
  };
};
