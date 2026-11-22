import type { Predicate } from "./types";

interface BuildInFilterParams {
  column: string;
  values?: readonly string[] | undefined;
}

export const buildInFilter = ({ column, values = [] }: BuildInFilterParams): null | Predicate => {
  if (values.length === 0) {
    return null;
  }

  return { sql: `${column} IN {${column}:Array(String)}`, parameters: { [column]: values } };
};
