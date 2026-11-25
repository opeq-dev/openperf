import { ATTR_DB_SYSTEM_NAME } from "@openperf/shared/attributes";

import { filterUrlAttributes, type FilterUrlAttributesParams } from "../url-filter";
import { readOptionalText } from "../values";
import { QUERY_TEXT_KEYS } from "./constants";
import { sanitizeDbQuery } from "./sanitize-db-query";

export const sanitizeSpanAttributes = ({
  attributes,
  filteredQueryParams,
}: FilterUrlAttributesParams) => {
  const system = readOptionalText(attributes[ATTR_DB_SYSTEM_NAME] ?? attributes["db.system"]);

  for (const key of QUERY_TEXT_KEYS) {
    const text = attributes[key];

    if (typeof text === "string") {
      attributes[key] = sanitizeDbQuery({ system, text });
    }
  }

  filterUrlAttributes({ attributes, filteredQueryParams });
};
