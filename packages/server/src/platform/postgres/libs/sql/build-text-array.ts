import { sql } from "drizzle-orm";

const quote = (value: string) => `"${value.replaceAll("\\", "\\\\").replaceAll('"', '\\"')}"`;

export const buildTextArray = (values: readonly string[]) =>
  sql`${`{${values.map((value) => quote(value)).join(",")}}`}::text[]`;
