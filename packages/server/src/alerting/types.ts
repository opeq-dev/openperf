import type { IssueSignal } from "../errors";
import type { Integrations } from "../integrations";
import type { EmailConfig } from "../platform/email";
import type { AlertRule } from "../platform/postgres";

export interface AlertRuleEntry {
  projectName: string;
  rule: AlertRule;
}

export interface DeliverJob {
  deliveryId: string;
}

export interface DeliveryConfig {
  appOrigin: string;
  email: EmailConfig;
  integrations: Integrations;
}

export interface EvaluateRuleJob {
  ruleId: string;
}

export interface IssueSignalsJob {
  signals: IssueSignal[];
}

export interface SendRuleTestJob {
  ruleId: string;
}
