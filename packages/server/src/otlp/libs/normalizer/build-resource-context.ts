import type { Platform } from "@openperf/shared";
import { ATTR_DEPLOYMENT_ENVIRONMENT_NAME, ATTR_USER_ID } from "@openperf/shared/attributes";

import type { Resource } from "../../wire";
import { getAttributes, readAttributeText, readOptionalText } from "../values";
import { buildAttributeMap } from "./build-attribute-map";
import { getPlatform } from "./get-platform";

export interface ResourceContext {
  attributes: Record<string, string>;
  environment: string;
  platform: Platform;
  userId: null | string;
}

export const buildResourceContext = (resource: Resource | undefined): ResourceContext => {
  const values = getAttributes(resource?.attributes);

  return {
    attributes: buildAttributeMap(values),
    environment: readAttributeText(
      values[ATTR_DEPLOYMENT_ENVIRONMENT_NAME] ?? values["deployment.environment"] ?? "default",
    ),
    platform: getPlatform(values),
    userId: readOptionalText(values[ATTR_USER_ID]),
  };
};
