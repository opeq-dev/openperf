import { ATTR_DB_SYSTEM_NAME, ATTR_HTTP_ROUTE, ATTR_URL_PATH } from "@openperf/shared/attributes";

import { readOptionalText } from "../values";
import type { ResourceContext } from "./build-resource-context";
import { readHttpMethod } from "./read-http-method";
import { readHttpStatusCode } from "./read-http-status-code";
import { readUserId } from "./read-user-id";

interface ReadSpanFieldsParams {
  attributes: Record<string, unknown>;
  resource: Pick<ResourceContext, "userId">;
}

export const readSpanFields = ({ attributes, resource }: ReadSpanFieldsParams) => ({
  httpMethod: readHttpMethod(attributes),
  httpRoute: readOptionalText(attributes[ATTR_HTTP_ROUTE]),
  httpStatusCode: readHttpStatusCode(attributes),
  dbSystem: readOptionalText(attributes[ATTR_DB_SYSTEM_NAME] ?? attributes["db.system"]),
  urlPath: readOptionalText(attributes[ATTR_URL_PATH]),
  userId: readUserId({ attributes, resource }),
});
