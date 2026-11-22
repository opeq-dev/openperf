import { BadRequestException } from "@nestjs/common";
import { signalKinds } from "@openperf/server/alerting";

import { buildApiError } from "../../../common/http";
import type { AlertCondition } from "./types";

export const normalizeAlertCondition = (condition: AlertCondition): AlertCondition => {
  if (signalKinds.includes(condition.kind)) {
    return { kind: condition.kind, comparison: null, threshold: null, windowMinutes: null };
  }

  if (condition.threshold === null || condition.windowMinutes === null) {
    throw new BadRequestException(
      buildApiError("ALERT_RULE_THRESHOLD_REQUIRED", "Set a threshold and a window for this alert"),
    );
  }

  if (condition.kind === "issue_spike") {
    if (condition.threshold < 1 || !Number.isInteger(condition.threshold)) {
      throw new BadRequestException(
        buildApiError(
          "ALERT_RULE_SPIKE_THRESHOLD_INVALID",
          "A spike threshold is a whole number of events, at least 1",
        ),
      );
    }

    return { ...condition, comparison: null };
  }

  if (condition.kind === "failure_rate" && condition.threshold > 100) {
    throw new BadRequestException(
      buildApiError(
        "ALERT_RULE_FAILURE_RATE_INVALID",
        "A failure rate threshold is a percentage from 0 to 100",
      ),
    );
  }

  return { ...condition, comparison: condition.comparison ?? "above" };
};
