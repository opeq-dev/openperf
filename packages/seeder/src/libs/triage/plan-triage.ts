import { mapify } from "radashi";

import { DAY_MS, HOUR_MS } from "../constants";
import type { SeedWindow } from "../resolve-window";
import type { Scenario } from "../types";
import { IGNORED_KEYS, RESOLVED_KEYS } from "./constants";
import type { TriageAction } from "./types";

interface PlanTriageParams {
  scenario: Scenario;
  window: SeedWindow;
}

export const planTriage = ({ scenario, window }: PlanTriageParams): TriageAction[] => {
  const byKey = mapify(scenario.errors, (definition) => definition.key);
  const toMs = window.to.getTime();

  return [
    ...RESOLVED_KEYS.flatMap((key) => {
      const definition = byKey.get(key);

      if (!definition) {
        return [];
      }

      const atMs =
        definition.profile === "ended"
          ? toMs - (definition.endedDaysAgo ?? 3) * DAY_MS + 2 * HOUR_MS
          : toMs - 2 * DAY_MS;

      return [{ atMs, keys: [key], status: "resolved" as const, silences: true }];
    }),
    ...(IGNORED_KEYS.some((key) => byKey.has(key))
      ? [{ atMs: toMs - DAY_MS, keys: IGNORED_KEYS, status: "ignored" as const, silences: false }]
      : []),
  ]
    .filter((action) => action.atMs > window.from.getTime())
    .toSorted((left, right) => left.atMs - right.atMs);
};
