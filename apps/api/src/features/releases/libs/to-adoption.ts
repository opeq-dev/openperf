import { ADOPTION_HOURS, type AdoptionPoint } from "@openperf/server/releases";
import { sum } from "radashi";

import { ADOPTION_BUCKET_HOURS } from "./constants";

const HOUR_MS = 3_600_000;

export const toAdoption = (points: readonly AdoptionPoint[]): number[] => {
  if (points.length === 0) {
    return [];
  }

  const startMs = Math.min(...points.map((point) => point.hourMs));

  const buckets = points
    .map((point) => ({
      bucket: Math.floor(Math.round((point.hourMs - startMs) / HOUR_MS) / ADOPTION_BUCKET_HOURS),
      transactions: point.transactions,
    }))
    .filter((point) => point.bucket < ADOPTION_HOURS / ADOPTION_BUCKET_HOURS);

  return Array.from({ length: ADOPTION_HOURS / ADOPTION_BUCKET_HOURS }, (_, bucket) =>
    sum(
      buckets.filter((point) => point.bucket === bucket),
      (point) => point.transactions,
    ),
  );
};
