import type { QueryField, QueryFieldSchema, QueryFieldSources } from "./types";

interface ResolveQueryFieldsParams {
  fields: readonly QueryFieldSchema[];
  sources?: QueryFieldSources | undefined;
}

export const resolveQueryFields = ({ fields, sources }: ResolveQueryFieldsParams): QueryField[] => {
  return fields.map((field) => {
    return field.kind === "text"
      ? field
      : {
          ...field,
          options: sources?.[field.name]?.options ?? field.options ?? [],
          loading: sources?.[field.name]?.loading ?? false,
        };
  });
};
