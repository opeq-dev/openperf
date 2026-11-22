import type { I18n } from "@lingui/core";
import { msg, plural } from "@lingui/core/macro";

import type { AlertRule } from "@/libs/api";

import { formatWindow } from "./formatWindow";

type AlertCondition = Pick<AlertRule, "comparison" | "kind" | "threshold" | "windowMinutes">;

interface FormatAlertConditionParams {
  condition: AlertCondition;
  i18n: I18n;
}

export const formatAlertCondition = (params: FormatAlertConditionParams) => {
  if (params.condition.kind === "new_issue") {
    return params.i18n._(msg`New errors`);
  }

  if (params.condition.kind === "regression") {
    return params.i18n._(msg`Regressions`);
  }

  const window = formatWindow({ minutes: params.condition.windowMinutes ?? 0, i18n: params.i18n });
  const threshold = params.condition.threshold ?? 0;
  const below = params.condition.comparison === "below";

  if (params.condition.kind === "issue_spike") {
    return params.i18n._(
      msg`${plural(threshold, { one: `≥ # event of a single error in ${window}`, other: `≥ # events of a single error in ${window}` })}`,
    );
  }

  if (params.condition.kind === "error_count") {
    const count = new Intl.NumberFormat(params.i18n.locale).format(threshold);

    return params.i18n._(
      below
        ? msg`Error count below ${count} in ${window}`
        : msg`Error count above ${count} in ${window}`,
    );
  }

  if (params.condition.kind === "failure_rate") {
    const rate = new Intl.NumberFormat(params.i18n.locale, {
      style: "percent",
      maximumFractionDigits: 2,
    }).format(threshold / 100);

    return params.i18n._(
      below
        ? msg`Failure rate below ${rate} in ${window}`
        : msg`Failure rate above ${rate} in ${window}`,
    );
  }

  const latency = new Intl.NumberFormat(params.i18n.locale, {
    style: "unit",
    unit: "millisecond",
    unitDisplay: "short",
    maximumFractionDigits: 2,
  }).format(threshold);

  return params.i18n._(
    below
      ? msg`P95 latency below ${latency} in ${window}`
      : msg`P95 latency above ${latency} in ${window}`,
  );
};
