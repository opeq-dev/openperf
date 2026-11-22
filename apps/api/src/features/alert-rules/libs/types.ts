import type { AlertRule } from "@openperf/server/postgres";

export type AlertCondition = Pick<AlertRule, "comparison" | "kind" | "threshold" | "windowMinutes">;
