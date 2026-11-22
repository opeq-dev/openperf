import { ATTR_HTTP_RESPONSE_STATUS_CODE } from "@openperf/shared/attributes";

import { parseInteger } from "../values";

export const readHttpStatusCode = (values: Record<string, unknown>) => {
  const code = parseInteger(values[ATTR_HTTP_RESPONSE_STATUS_CODE] ?? values["http.status_code"]);
  return code !== null && code >= 100 && code <= 599 ? code : null;
};
