import type { toReleaseMarkers } from "./toReleaseMarkers";

interface GroupReleaseRangesParams {
  minBuckets: number;
  releases: ReturnType<typeof toReleaseMarkers>;
  times: readonly number[];
}

interface ReleaseGroup {
  from: number;
  id: string;
  index: number;
  versions: string[];
}

export const groupReleaseRanges = ({ minBuckets, releases, times }: GroupReleaseRangesParams) => {
  const groups: ReleaseGroup[] = [];

  for (const release of releases) {
    const index = Math.max(
      times.findLastIndex((time) => time <= release.time),
      0,
    );
    const last = groups.at(-1);

    if (last && (index === last.index || (!release.latest && index - last.index < minBuckets))) {
      last.versions.push(release.version);
    } else {
      groups.push({ from: release.time, id: release.id, index, versions: [release.version] });
    }
  }

  return groups.map((group, index) => ({
    from: group.from,
    id: group.id,
    to: groups[index + 1]?.from,
    versions: group.versions,
  }));
};
