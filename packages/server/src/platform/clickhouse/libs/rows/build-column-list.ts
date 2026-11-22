import type { z } from "zod";

import { listColumns } from "./list-columns";

export const buildColumnList = (schema: z.ZodObject) =>
  listColumns(schema)
    .map(({ name }) => name)
    .join(", ");
