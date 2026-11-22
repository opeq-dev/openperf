import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";

import { providerMeta } from "@/features/integrations/constants";
import { type ProviderInfo } from "@/features/integrations/types";
import { zAlertProvider } from "@/libs/api";

import type { AlertProviderId, AlertRuleFormValues, AlertRuleKind } from "./types";

interface AlertKindGroup {
  id: AlertKindInfo["group"];
  label: MessageDescriptor;
}

interface AlertKindInfo {
  group: "issues" | "metrics";
  kind: AlertRuleKind;
  label: MessageDescriptor;
  unit?: MessageDescriptor;
}

export const alertProviders: ProviderInfo<AlertProviderId>[] = zAlertProvider.options.map((id) =>
  Object.assign({ id }, providerMeta[id]),
);

export const signalKinds: readonly AlertRuleKind[] = ["new_issue", "regression"];

export const alertKindGroups: AlertKindGroup[] = [
  { id: "issues", label: msg`Issues` },
  { id: "metrics", label: msg`Metrics` },
];

export const alertKinds: AlertKindInfo[] = [
  {
    kind: "new_issue",
    group: "issues",
    label: msg`New error`,
  },
  {
    kind: "regression",
    group: "issues",
    label: msg`Regression`,
  },
  {
    kind: "issue_spike",
    group: "issues",
    label: msg`Error spike`,
    unit: msg`events`,
  },
  {
    kind: "error_count",
    group: "metrics",
    label: msg`Error count`,
    unit: msg`errors`,
  },
  {
    kind: "failure_rate",
    group: "metrics",
    label: msg`Failure rate`,
    unit: msg`%`,
  },
  {
    kind: "p95_latency",
    group: "metrics",
    label: msg`P95 latency`,
    unit: msg`ms`,
  },
];

export const emptyAlertRuleForm: AlertRuleFormValues = {
  name: "",
  projectId: "",
  kind: "new_issue",
  environments: [],
  comparison: "above",
  threshold: "",
  windowMinutes: 5,
  cooldownMinutes: 30,
  notifyRecovery: true,
  integrationIds: [],
};
