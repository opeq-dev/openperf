import { Dot, type DotProps } from "@openperf/deft";

import { alertRuleStatusLabels } from "@/libs/vocabulary";

import type { AlertRuleStatus } from "../types";

interface AlertRuleListStatusProps {
  status: AlertRuleStatus;
}

const statusTones: Record<AlertRuleStatus, NonNullable<DotProps["tone"]>> = {
  firing: "error",
  muted: "warning",
  disabled: "debug",
  ok: "success",
};

export const AlertRuleListStatus = ({ status }: AlertRuleListStatusProps) => (
  <Dot.Root tone={statusTones[status]}>{alertRuleStatusLabels[status]}</Dot.Root>
);
