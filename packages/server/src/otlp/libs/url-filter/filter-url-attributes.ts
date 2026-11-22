import { ATTR_URL_QUERY } from "@openperf/shared/attributes";

import { URL_KEYS } from "./constants";
import { filterQuery } from "./filter-query";
import { filterUrl } from "./filter-url";

export interface FilterUrlAttributesParams {
  attributes: Record<string, unknown>;
  filteredQueryParams: null | readonly string[];
}

export const filterUrlAttributes = ({
  attributes,
  filteredQueryParams,
}: FilterUrlAttributesParams): Record<string, unknown> => {
  return Object.fromEntries(
    Object.entries(attributes).map(([key, value]) => {
      if (typeof value !== "string") {
        return [key, value];
      }

      if (URL_KEYS.has(key)) {
        return [key, filterUrl({ filteredQueryParams, url: value })];
      }

      return [
        key,
        key === ATTR_URL_QUERY ? filterQuery({ filteredQueryParams, query: value }) : value,
      ];
    }),
  );
};
