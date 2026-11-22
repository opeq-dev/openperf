import { filterCredentials } from "./filter-credentials";
import { filterQuery } from "./filter-query";

export interface FilterUrlParams {
  filteredQueryParams: null | readonly string[];
  url: string;
}

export const filterUrl = ({ filteredQueryParams, url }: FilterUrlParams): string => {
  const fragmentStart = url.indexOf("#");
  const address = fragmentStart === -1 ? url : url.slice(0, fragmentStart);
  const queryStart = address.indexOf("?");
  const query =
    queryStart === -1
      ? ""
      : `?${filterQuery({ filteredQueryParams, query: address.slice(queryStart + 1) })}`;

  return `${filterCredentials(queryStart === -1 ? address : address.slice(0, queryStart))}${query}${url.slice(address.length)}`;
};
