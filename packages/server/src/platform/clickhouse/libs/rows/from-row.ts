import type { z } from "zod";

import type { Row } from "../../clickhouse-connection";
import { listColumns } from "./list-columns";

export const fromRow = <Schema extends z.ZodObject>(schema: Schema, row: Row): z.infer<Schema> =>
  schema.parse(
    Object.fromEntries(
      listColumns(schema).map(({ key, name, nullable }) => {
        const value = row[name];
        return [key, value === "" && nullable ? null : value];
      }),
    ),
  );
