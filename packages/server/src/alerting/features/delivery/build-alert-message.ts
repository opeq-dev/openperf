import type { AlertMessage, AlertMessageField } from "../../../integrations";
import type { AlertEventType, AlertSnapshot } from "../../../platform/postgres";
import { SILENCE_MINUTES } from "../evaluation";
import { eventTones, metricLabels } from "./constants";
import { formatMetricValue } from "./format-metric-value";
import { truncateText } from "./truncate-text";

interface BuildAlertMessageParams {
  appOrigin: string;
  organizationSlug: string;
  ruleId: null | string;
  snapshot: AlertSnapshot;
  type: AlertEventType;
}

const buildTitle = (type: AlertEventType, snapshot: AlertSnapshot) => {
  const subject = snapshot.group?.type ?? snapshot.ruleName;

  const titles: Record<AlertEventType, string> = {
    new: `New error: ${subject}`,
    regressed: `Regression: ${subject}`,
    spike: `Spike: ${subject}`,
    firing: `Firing: ${snapshot.ruleName}`,
    resolved: `Resolved: ${subject}`,
    test: `Test: ${snapshot.ruleName}`,
  };

  return titles[type];
};

const buildMetricSummary = (type: AlertEventType, snapshot: AlertSnapshot) => {
  if (type === "resolved" && snapshot.value === null) {
    return `No transactions in the last ${Math.max(snapshot.windowMinutes ?? 0, SILENCE_MINUTES)} min.`;
  }

  const label = (snapshot.kind && metricLabels[snapshot.kind]) ?? "Value";
  const value = formatMetricValue(snapshot.kind, snapshot.value ?? 0);
  const threshold = formatMetricValue(snapshot.kind, snapshot.threshold ?? 0);

  return type === "resolved"
    ? `${label} is back to ${value} (threshold ${threshold}).`
    : `${label} is ${value}, ${snapshot.comparison === "below" ? "below" : "above"} ${threshold} in the last ${snapshot.windowMinutes ?? 0} min.`;
};

const buildSummary = (
  type: AlertEventType,
  snapshot: AlertSnapshot,
): { format: AlertMessage["summaryFormat"]; text: string } => {
  if (type === "test") {
    return {
      format: "text",
      text: "This is a test notification from OpenPerf. Alerts from this rule will look like this.",
    };
  }

  return snapshot.group
    ? { format: "code", text: snapshot.group.message }
    : { format: "text", text: buildMetricSummary(type, snapshot) };
};

const buildFields = (type: AlertEventType, snapshot: AlertSnapshot): AlertMessageField[] => [
  ...(snapshot.projectName ? [{ label: "Project", value: snapshot.projectName }] : []),
  {
    label: "Environment",
    value: snapshot.environments.length > 0 ? snapshot.environments.join(", ") : "All",
  },
  ...(snapshot.group && type === "spike" && snapshot.value !== null
    ? [
        {
          label: "Events",
          value: `${snapshot.value} in ${snapshot.windowMinutes ?? 0} min (threshold ${snapshot.threshold ?? 0})`,
        },
      ]
    : []),
  ...(snapshot.group?.culprit ? [{ label: "Culprit", value: snapshot.group.culprit }] : []),
  ...(snapshot.group ? [{ label: "Level", value: snapshot.group.level }] : []),
  { label: "Rule", value: snapshot.ruleName },
];

const buildUrl = (params: BuildAlertMessageParams) => {
  const base = `/${encodeURIComponent(params.organizationSlug)}`;

  if (params.snapshot.group && params.snapshot.projectId) {
    const url = new URL(
      `${base}/errors/${encodeURIComponent(params.snapshot.group.id)}`,
      params.appOrigin,
    );

    url.searchParams.set("projectIds", JSON.stringify([params.snapshot.projectId]));
    return url.href;
  }

  return new URL(
    params.ruleId
      ? `${base}/settings/organization/alerts/${encodeURIComponent(params.ruleId)}`
      : `${base}/settings/organization/alerts`,
    params.appOrigin,
  ).href;
};

export const buildAlertMessage = (params: BuildAlertMessageParams): AlertMessage => {
  const summary = buildSummary(params.type, params.snapshot);

  return {
    title: truncateText(buildTitle(params.type, params.snapshot), 200),
    summary: truncateText(summary.text, 1500),
    summaryFormat: summary.format,
    fields: buildFields(params.type, params.snapshot).map((field) => ({
      label: field.label,
      value: truncateText(field.value, 300),
    })),
    context: params.snapshot.projectName ? `OpenPerf · ${params.snapshot.projectName}` : "OpenPerf",
    url: buildUrl(params),
    tone: eventTones[params.type],
  };
};
