import { ATTR_URL_QUERY } from "@openperf/shared/attributes";
import { filterQuery, filterUrl } from "@openperf/shared/url-filter";

import { URL_KEYS } from "./constants";

export interface FilterUrlAttributesParams {
  attributes: Record<string, unknown>;
  filteredQueryParams: null | readonly string[];
}

export const filterUrlAttributes = ({
  attributes,
  filteredQueryParams,
}: FilterUrlAttributesParams) => {
  for (const key of URL_KEYS) {
    const url = attributes[key];

    if (typeof url === "string") {
      attributes[key] = filterUrl({ filteredQueryParams, url });
    }
  }

  const query = attributes[ATTR_URL_QUERY];

  if (typeof query === "string") {
    attributes[ATTR_URL_QUERY] = filterQuery({ filteredQueryParams, query });
  }
};
