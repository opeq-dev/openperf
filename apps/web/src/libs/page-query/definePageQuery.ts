import { type QueryFieldSchema } from "@/libs/query-expression";

import { createQuerySearchSchema } from "./createQuerySearchSchema";
import { getQueryKeys } from "./getQueryKeys";

interface DefinePageQueryParams<TFields extends readonly QueryFieldSchema[]> {
  fields: TFields;
}

export const definePageQuery = <const TFields extends readonly QueryFieldSchema[]>(
  params: DefinePageQueryParams<TFields>,
) => ({
  ...params,
  schema: createQuerySearchSchema(params.fields),
  keys: getQueryKeys(params.fields),
});
