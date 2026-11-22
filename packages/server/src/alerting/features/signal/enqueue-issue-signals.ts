import { sql } from "drizzle-orm";
import { fromDrizzle, type PgBoss } from "pg-boss";

import type { IssueSignal } from "../../../errors";
import type { DatabaseTransaction } from "../../../platform/postgres";
import { alertQueues } from "../../libs/queue";
import type { IssueSignalsJob } from "../../types";

interface EnqueueIssueSignalsParams {
  boss: PgBoss;
  signals: IssueSignal[];
  transaction: DatabaseTransaction;
}

export const enqueueIssueSignals = async (params: EnqueueIssueSignalsParams) => {
  await params.boss.insert(
    alertQueues.issueSignals,
    [{ data: { signals: params.signals } satisfies IssueSignalsJob }],
    { db: fromDrizzle(params.transaction, sql) },
  );
};
