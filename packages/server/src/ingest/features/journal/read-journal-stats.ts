import { join } from "node:path";

import { sum } from "radashi";

import { LOCK_FILE } from "./constants";
import { listEntries } from "./list-entries";
import { readLaneStats } from "./read-lane-stats";
import type { JournalStats } from "./types";

interface ReadJournalStatsParams {
  directory: string;
  now?: number;
  tables: readonly string[];
}

export const readJournalStats = async ({
  directory,
  tables,
  now = Date.now(),
}: ReadJournalStatsParams): Promise<JournalStats> => {
  const lanes = await Promise.all(
    (await listEntries(directory))
      .filter((writer) => writer !== LOCK_FILE)
      .flatMap((writer) => tables.map((table) => readLaneStats(join(directory, writer, table)))),
  );

  return {
    pendingBytes: sum(lanes, (lane) => lane.pendingBytes),
    dead: sum(lanes, (lane) => lane.dead),
    deadBytes: sum(lanes, (lane) => lane.deadBytes),
    dropped: sum(lanes, (lane) => lane.dropped),
    written: sum(lanes, (lane) => lane.written),
    writtenBytes: sum(lanes, (lane) => lane.writtenBytes),
    lagMs: now - Math.min(now, ...lanes.map((lane) => lane.oldestEnqueuedAt ?? now)),
    pausedMs: Math.max(0, ...lanes.map((lane) => now - (lane.pausedSince ?? now))),
  };
};
