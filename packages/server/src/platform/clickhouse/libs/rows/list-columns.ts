import { snake } from "radashi";
import { z } from "zod";

interface Column {
  key: string;
  name: string;
  nullable: boolean;
}

const columnsBySchema = new WeakMap<z.ZodObject, readonly Column[]>();

export const listColumns = (schema: z.ZodObject): readonly Column[] => {
  const known = columnsBySchema.get(schema);

  if (known) {
    return known;
  }

  const columns = Object.entries(schema.shape).map(([key, field]) => ({
    key,
    name: snake(key),
    nullable: field instanceof z.ZodNullable,
  }));

  columnsBySchema.set(schema, columns);

  return columns;
};
