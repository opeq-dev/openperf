import { type Platform } from "@openperf/shared";
import {
  ATTR_HTTP_ROUTE,
  ATTR_URL_FULL,
  ATTR_URL_PATH,
  OPENPERF_ATTR,
} from "@openperf/shared/attributes";

import { readOptionalText } from "../values";
import { normalizeUrlPath } from "./normalize-url-path";
import { readHttpMethod } from "./read-http-method";

interface GetTransactionNameParams {
  name: string;
  named: boolean;
  platform: Platform;
  values: Record<string, unknown>;
}

export const getTransactionName = ({ named, values, name, platform }: GetTransactionNameParams) => {
  if (!named) {
    return "";
  }

  if (platform === "browser") {
    const url = readOptionalText(values[ATTR_URL_PATH]) ?? readOptionalText(values[ATTR_URL_FULL]);

    return (
      readOptionalText(values[OPENPERF_ATTR.transaction]) ?? (url ? normalizeUrlPath(url) : name)
    );
  }

  const route = readOptionalText(values[ATTR_HTTP_ROUTE]);

  if (!route) {
    return name;
  }

  const method = readHttpMethod(values)?.toUpperCase();
  return method && !route.startsWith(`${method} `) ? `${method} ${route}` : route;
};
