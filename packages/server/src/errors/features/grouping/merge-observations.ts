import type { ErrorObservation, MergedGroup } from "../../types";
import { getGroupKey } from "./get-group-key";

export const mergeObservations = (observations: readonly ErrorObservation[]) => {
  const merged = new Map<string, MergedGroup>();

  observations.forEach((observation) => {
    const key = getGroupKey(observation.projectId, observation.fingerprint);
    const existing = merged.get(key);

    if (!existing) {
      merged.set(key, {
        key,
        oldest: observation,
        lastSeen: observation.timestamp,
        environments: new Set([observation.environment]),
      });

      return;
    }

    if (Date.parse(observation.timestamp) < Date.parse(existing.oldest.timestamp)) {
      existing.oldest = observation;
    }

    if (Date.parse(observation.timestamp) > Date.parse(existing.lastSeen)) {
      existing.lastSeen = observation.timestamp;
    }

    existing.environments.add(observation.environment);
  });

  return [...merged.values()].toSorted((left, right) => (left.key < right.key ? -1 : 1));
};
