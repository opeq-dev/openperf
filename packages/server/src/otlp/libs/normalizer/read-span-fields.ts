import {
  ATTR_DB_SYSTEM_NAME,
  ATTR_HTTP_ROUTE,
  ATTR_URL_PATH,
  ATTR_USER_ID,
} from "@openperf/shared/attributes";

import { readOptionalText } from "../values";
import { readHttpMethod } from "./read-http-method";
import { readHttpStatusCode } from "./read-http-status-code";

export const readSpanFields = (values: Record<string, unknown>) => ({
  httpMethod: readHttpMethod(values),
  httpRoute: readOptionalText(values[ATTR_HTTP_ROUTE]),
  httpStatusCode: readHttpStatusCode(values),
  dbSystem: readOptionalText(values[ATTR_DB_SYSTEM_NAME] ?? values["db.system"]),
  urlPath: readOptionalText(values[ATTR_URL_PATH]),
  userId: readOptionalText(values[ATTR_USER_ID]),
});
