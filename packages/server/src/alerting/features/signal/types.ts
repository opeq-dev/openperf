import type { ErrorGroupStatus } from "@openperf/shared";

import type { IssueSignal } from "../../../errors";
import type { AlertSnapshotGroup } from "../../../platform/postgres";
import type { AlertRuleEntry } from "../../types";

export interface SignalGroup extends AlertSnapshotGroup {
  status: ErrorGroupStatus;
}

export interface SignalMatch {
  entry: AlertRuleEntry;
  signal: IssueSignal;
}
