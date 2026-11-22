import { getAlertTransition } from "./get-alert-transition";
import type { AlertStateSnapshot, SpikeTransition, TransitionRule } from "./types";

interface GetSpikeTransitionsParams {
  hits: ReadonlyMap<string, number>;
  now: Date;
  rule: TransitionRule;
  states: ReadonlyMap<string, AlertStateSnapshot>;
  subjects: string[];
}

export const getSpikeTransitions = (params: GetSpikeTransitionsParams): SpikeTransition[] =>
  params.subjects.map((subject) => ({
    subject,
    value: params.hits.get(subject) ?? null,
    ...getAlertTransition({
      state: params.states.get(subject) ?? null,
      breached: params.hits.has(subject),
      rule: params.rule,
      now: params.now,
    }),
  }));
