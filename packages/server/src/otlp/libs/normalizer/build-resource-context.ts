import type { Platform } from "@openperf/shared";
import { ATTR_DEPLOYMENT_ENVIRONMENT_NAME, ATTR_SERVICE_NAME } from "@openperf/shared/attributes";

import type { Resource } from "../../wire";
import { getAttributes, readAttributeText } from "../values";
import { getPlatform } from "./get-platform";

export interface ResourceContext {
  environment: string;
  platform: Platform;
  serviceName: string;
  values: Record<string, unknown>;
}

export const buildResourceContext = (resource: Resource | undefined): ResourceContext => {
  const values = getAttributes(resource?.attributes);

  return {
    values,
    environment: readAttributeText(
      values[ATTR_DEPLOYMENT_ENVIRONMENT_NAME] ?? values["deployment.environment"] ?? "default",
    ),
    serviceName: readAttributeText(values[ATTR_SERVICE_NAME] ?? "unknown"),
    platform: getPlatform(values),
  };
};
