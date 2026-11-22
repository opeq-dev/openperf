import { ATTR_DB_SYSTEM_NAME } from "@openperf/shared/attributes";

import { filterUrlAttributes } from "../url-filter";
import { readOptionalText } from "../values";
import { QUERY_TEXT_KEYS } from "./constants";
import { sanitizeDbQuery } from "./sanitize-db-query";

const queryTextKeys = new Set<string>(QUERY_TEXT_KEYS);

interface SanitizeSpanAttributesParams {
  attributes: Record<string, unknown>;
  filteredQueryParams: null | readonly string[];
  resource: Record<string, unknown>;
}

export const sanitizeSpanAttributes = ({
  attributes,
  filteredQueryParams,
  resource,
}: SanitizeSpanAttributesParams) => {
  const values = { ...resource, ...attributes };
  const system = readOptionalText(values[ATTR_DB_SYSTEM_NAME] ?? values["db.system"]);

  return filterUrlAttributes({
    attributes: Object.fromEntries(
      Object.entries(attributes).map(([key, value]) => [
        key,
        typeof value === "string" && queryTextKeys.has(key)
          ? sanitizeDbQuery({ system, text: value })
          : value,
      ]),
    ),
    filteredQueryParams,
  });
};
