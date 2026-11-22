import { ATTR_HTTP_REQUEST_METHOD } from "@openperf/shared/attributes";

import { readOptionalText } from "../values";

export const readHttpMethod = (values: Record<string, unknown>) =>
  readOptionalText(values[ATTR_HTTP_REQUEST_METHOD] ?? values["http.method"]);
