import { sql } from "drizzle-orm";
import { fromDrizzle, type PgBoss, type SendOptions } from "pg-boss";

import type { DatabaseTransaction } from "../../database";

export interface SendJobParams<Data extends object> {
  boss: Pick<PgBoss, "send">;
  data: Data;
  name: string;
  options?: SendOptions;
  transaction?: DatabaseTransaction;
}

export const sendJob = <Data extends object>(params: SendJobParams<Data>) =>
  params.boss.send(params.name, params.data, {
    ...params.options,
    ...(params.transaction ? { db: fromDrizzle(params.transaction, sql) } : {}),
  });
