import type { ErrorGroupStatus } from "@openperf/shared";

import type {
  alertComparisons,
  alertEventTypes,
  alertPhases,
  alertProviders,
  alertRuleKinds,
  apiTokenScopes,
  codeProviders,
  integrationCapabilities,
  integrationProviders,
  issueProviders,
  projectColors,
  projectFrameworks,
  projectTypes,
  webhookDeliveryEventTypes,
} from "./constants";

export type AlertComparison = (typeof alertComparisons)[number];

export type AlertEventType = (typeof alertEventTypes)[number];

export type AlertPhase = (typeof alertPhases)[number];

export type AlertProvider = (typeof alertProviders)[number];

export type AlertRuleKind = (typeof alertRuleKinds)[number];

export interface AlertSnapshot {
  comparison: AlertComparison | null;
  environments: string[];
  group: AlertSnapshotGroup | null;
  kind: AlertRuleKind | null;
  projectId: null | string;
  projectName: null | string;
  ruleName: string;
  threshold: null | number;
  value: null | number;
  windowMinutes: null | number;
}

export interface AlertSnapshotGroup {
  culprit: null | string;
  id: string;
  level: string;
  message: string;
  type: string;
}

export type ApiTokenScope = (typeof apiTokenScopes)[number];

export type CodeProvider = (typeof codeProviders)[number];

export type IntegrationCapability = (typeof integrationCapabilities)[number];

export type IntegrationProvider = (typeof integrationProviders)[number];

export interface IntegrationSettings {
  defaultTeamId?: string;
}

export type IssueProvider = (typeof issueProviders)[number];

export type ProjectColor = (typeof projectColors)[number];

export type ProjectFramework = (typeof projectFrameworks)[number];

export type ProjectType = (typeof projectTypes)[number];

export type WebhookEventDataMap = {
  "alert.firing": WebhookAlertData;
  "alert.resolved": WebhookAlertData;
  "error.created": WebhookErrorData;
  "error.regressed": WebhookErrorData;
  "release.created": WebhookReleaseData;
  "release.deployed": WebhookDeployData;
  "webhook.test": { webhookId: string };
};

export type WebhookPayload = {
  createdAt: string;
  data: WebhookEventDataMap[WebhookPayload["type"]];
  id: string;
  organization: { id: string; slug: string };
  project: { id: string; name: string; slug: string } | null;
  type: (typeof webhookDeliveryEventTypes)[number];
};

type WebhookAlertData = {
  environments: string[];
  event: { id: string; type: AlertEventType };
  group: AlertSnapshotGroup | null;
  rule: {
    comparison: null | string;
    id: string;
    kind: AlertRuleKind;
    name: string;
    threshold: null | number;
    windowMinutes: null | number;
  };
  value: null | number;
};

type WebhookDeployData = {
  deploy: {
    environment: string;
    finishedAt: string;
    id: string;
    name: null | string;
    startedAt: null | string;
    url: null | string;
  };
} & WebhookReleaseData;

type WebhookErrorData = {
  environments: string[];
  group: {
    culprit: null | string;
    firstSeenAt: string;
    id: string;
    level: string;
    message: string;
    status: ErrorGroupStatus;
    type: string;
  };
};

type WebhookReleaseData = {
  release: {
    id: string;
    projectVersion: string;
    ref: null | string;
    releasedAt: null | string;
    url: null | string;
    version: string;
  };
};
