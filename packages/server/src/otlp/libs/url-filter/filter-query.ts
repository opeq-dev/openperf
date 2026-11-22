import { FILTERED } from "./constants";
import { isFilteredParam } from "./is-filtered-param";

export interface FilterQueryParams {
  filteredQueryParams: null | readonly string[];
  query: string;
}

export const filterQuery = ({ filteredQueryParams, query }: FilterQueryParams): string => {
  return query
    .split("&")
    .map((pair) => {
      const nameEnd = pair.indexOf("=");

      return nameEnd !== -1 &&
        isFilteredParam({ filteredQueryParams, name: pair.slice(0, nameEnd) })
        ? `${pair.slice(0, nameEnd)}=${FILTERED}`
        : pair;
    })
    .join("&");
};
