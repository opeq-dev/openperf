import type { AlertPhase } from "../../../platform/postgres";

export interface AlertStateSnapshot {
  firingSince: Date | null;
  lastNotifiedAt: Date | null;
  phase: AlertPhase;
}

export interface AlertTransition extends AlertStateSnapshot {
  event: "firing" | "resolved" | null;
}

export interface SpikeTransition extends AlertTransition {
  subject: string;
  value: null | number;
}

export interface TransitionRule {
  cooldownMinutes: number;
  notifyRecovery: boolean;
}
