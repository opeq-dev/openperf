import { isDefaultSelection, type QueryFieldSchema } from "../fields";

interface NormalizeFilterValueParams {
  field: QueryFieldSchema;
  value: string | string[];
}

export const normalizeFilterValue = ({ field, value }: NormalizeFilterValueParams) => {
  if (field.kind === "text") {
    return typeof value === "string" && value.length > 0 ? value : undefined;
  }

  const picked = Array.isArray(value) ? value : [];
  return isDefaultSelection(picked, field.defaultValues) ? undefined : picked;
};
