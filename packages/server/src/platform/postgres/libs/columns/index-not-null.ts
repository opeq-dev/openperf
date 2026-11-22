import { sql } from "drizzle-orm";
import { type AnyPgColumn, index } from "drizzle-orm/pg-core";

export const indexNotNull = (name: string, column: AnyPgColumn) =>
  index(name)
    .on(column)
    .where(sql`${column} IS NOT NULL`);
