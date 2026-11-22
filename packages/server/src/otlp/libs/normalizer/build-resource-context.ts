import type { Platform } from "@openperf/shared";
import { ATTR_DEPLOYMENT_ENVIRONMENT_NAME } from "@openperf/shared/attributes";

import type { Resource } from "../../wire";
import { getAttributes, readAttributeText } from "../values";
import { getPlatform } from "./get-platform";

export interface ResourceContext {
  environment: string;
  platform: Platform;
  values: Record<string, unknown>;
}

export const buildResourceContext = (resource: Resource | undefined): ResourceContext => {
  const values = getAttributes(resource?.attributes);

  return {
    values,
    environment: readAttributeText(
      values[ATTR_DEPLOYMENT_ENVIRONMENT_NAME] ?? values["deployment.environment"] ?? "default",
    ),
    platform: getPlatform(values),
  };
};
