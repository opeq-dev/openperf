import type { AlertProvider, AlertRule, IntegrationSummary } from "@/libs/api";

export type AlertIntegration = { provider: AlertProviderId } & IntegrationSummary;

export type AlertProviderId = AlertProvider;

export interface AlertRuleFormValues {
  comparison: NonNullable<AlertRule["comparison"]>;
  cooldownMinutes: number;
  environments: string[];
  integrationIds: string[];
  kind: AlertRuleKind;
  name: string;
  notifyRecovery: boolean;
  projectId: string;
  threshold: string;
  windowMinutes: number;
}

export type AlertRuleKind = AlertRule["kind"];

export type AlertRuleStatus = "disabled" | "muted" | AlertRule["phase"];

export interface DeepLinkConnectPayload {
  known: ReadonlyMap<string, string>;
  provider: AlertProviderId;
  url: string;
}
