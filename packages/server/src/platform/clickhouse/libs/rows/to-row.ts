import type { z } from "zod";

import { listColumns } from "./list-columns";

export const toRow = <Schema extends z.ZodObject>(
  schema: Schema,
  value: z.infer<Schema>,
): Record<string, unknown> => {
  const row: Record<string, unknown> = {};

  for (const { key, name } of listColumns(schema)) {
    row[name] = Reflect.get(value, key) ?? "";
  }

  return row;
};
