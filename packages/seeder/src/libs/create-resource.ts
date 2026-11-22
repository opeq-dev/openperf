import type { DemoService } from "@openperf/server/ingest";
import type { Platform } from "@openperf/shared";
import {
  ATTR_DEPLOYMENT_ENVIRONMENT_NAME,
  ATTR_SERVICE_VERSION,
  ATTR_TELEMETRY_SDK_LANGUAGE,
  TELEMETRY_SDK_LANGUAGE_VALUE_WEBJS,
} from "@openperf/shared/attributes";

import { getVersionAt } from "./get-version-at";
import type { Scenario, SeedResource } from "./types";

interface CreateResourceParams {
  environment: string;
  moment: Date;
  platform: Platform;
  scenario: Scenario;
  service: DemoService;
}

export const createResource = (params: CreateResourceParams): SeedResource => ({
  service: params.service,
  attributes: {
    [ATTR_SERVICE_VERSION]: getVersionAt({
      releases: params.scenario.releases,
      moment: params.moment,
      environment: params.environment,
    }),
    [ATTR_DEPLOYMENT_ENVIRONMENT_NAME]: params.environment,
    "telemetry.sdk.name": "openperf",
    [ATTR_TELEMETRY_SDK_LANGUAGE]:
      params.platform === "browser" ? TELEMETRY_SDK_LANGUAGE_VALUE_WEBJS : "nodejs",
  },
});
