import type { Release } from "@/libs/api";

export const toReleaseMarkers = (
  releases: readonly Pick<Release, "createdAt" | "id" | "releasedAt" | "version">[],
) => {
  const sorted = releases
    .map((release) => ({ release, time: Date.parse(release.releasedAt ?? release.createdAt) }))
    .toSorted((left, right) => left.time - right.time);

  return sorted.map((item, index) => ({
    id: item.release.id,
    time: item.time,
    version: item.release.version,
    latest: index === sorted.length - 1,
  }));
};
