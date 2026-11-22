import { alertState, type DatabaseTransaction } from "../../../platform/postgres";
import type { AlertStateSnapshot } from "./types";

interface SaveAlertStateParams {
  now: Date;
  ruleId: string;
  state: AlertStateSnapshot;
  subject: string;
  transaction: DatabaseTransaction;
  value: null | number;
}

export const saveAlertState = async (params: SaveAlertStateParams) => {
  const values = {
    phase: params.state.phase,
    firingSince: params.state.firingSince,
    lastNotifiedAt: params.state.lastNotifiedAt,
    lastValue: params.value,
    lastEvaluatedAt: params.now,
  };

  await params.transaction
    .insert(alertState)
    .values({ ruleId: params.ruleId, subject: params.subject, ...values })
    .onConflictDoUpdate({ target: [alertState.ruleId, alertState.subject], set: values });
};
