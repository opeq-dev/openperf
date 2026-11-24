import { ATTR_USER_ID } from "@openperf/shared/attributes";

import { readOptionalText } from "../values";
import type { ResourceContext } from "./build-resource-context";

interface ReadUserIdParams {
  attributes: Record<string, unknown>;
  resource: Pick<ResourceContext, "userId">;
}

export const readUserId = ({ attributes, resource }: ReadUserIdParams) =>
  readOptionalText(attributes[ATTR_USER_ID]) ?? resource.userId;
