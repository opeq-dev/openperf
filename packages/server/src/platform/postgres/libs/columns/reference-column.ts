import { type AnyPgColumn, text } from "drizzle-orm/pg-core";

export const referenceColumn = (name: string, column: () => AnyPgColumn) =>
  text(name).notNull().references(column, { onDelete: "cascade" });
