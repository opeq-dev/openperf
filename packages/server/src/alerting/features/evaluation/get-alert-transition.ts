import { isCoolingDown } from "../../libs/rules";
import type { AlertStateSnapshot, AlertTransition, TransitionRule } from "./types";

interface GetAlertTransitionParams {
  breached: boolean | null;
  now: Date;
  rule: TransitionRule;
  state: AlertStateSnapshot | null;
}

const idle: AlertStateSnapshot = { phase: "ok", firingSince: null, lastNotifiedAt: null };

export const getAlertTransition = (params: GetAlertTransitionParams): AlertTransition => {
  const state = params.state ?? idle;

  if (params.breached === null) {
    return { ...state, event: null };
  }

  if (state.phase === "firing") {
    return params.breached
      ? { ...state, event: null }
      : {
          phase: "ok",
          firingSince: null,
          lastNotifiedAt: state.lastNotifiedAt,
          event: params.rule.notifyRecovery ? "resolved" : null,
        };
  }

  return params.breached &&
    !isCoolingDown({
      lastNotifiedAt: state.lastNotifiedAt,
      cooldownMinutes: params.rule.cooldownMinutes,
      now: params.now,
    })
    ? { phase: "firing", firingSince: params.now, lastNotifiedAt: params.now, event: "firing" }
    : { ...state, event: null };
};
