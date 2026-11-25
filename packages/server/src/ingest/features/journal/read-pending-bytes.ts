import { stat } from "node:fs/promises";
import { join } from "node:path";

import { sum } from "radashi";

import { LOCK_FILE } from "./constants";
import { getSegmentPath } from "./get-segment-path";
import { listEntries } from "./list-entries";
import { listSegments } from "./list-segments";
import { readCursor } from "./read-cursor";

interface ReadPendingBytesParams {
  directory: string;
  tables: readonly string[];
}

const readSize = async (path: string) => {
  try {
    return (await stat(path)).size;
  } catch {
    return 0;
  }
};

const readLanePendingBytes = async (directory: string) => {
  const [cursor, segments] = await Promise.all([readCursor(directory), listSegments(directory)]);
  const pending = segments.filter((segment) => segment >= cursor.segment);
  const [head] = pending;

  if (head === undefined) {
    return 0;
  }

  const offset = head === cursor.segment ? cursor.offset : 0;
  const sizes = await Promise.all(
    pending.map((segment) => readSize(getSegmentPath(directory, segment))),
  );

  return Math.max(0, sum(sizes) - offset);
};

export const readPendingBytes = async ({
  directory,
  tables,
}: ReadPendingBytesParams): Promise<number> => {
  const allowed = new Set(tables);
  const writers = (await listEntries(directory)).filter((writer) => writer !== LOCK_FILE);
  const directories = (
    await Promise.all(
      writers.map(async (writer) =>
        (await listEntries(join(directory, writer)))
          .filter((table) => allowed.has(table))
          .map((table) => join(directory, writer, table)),
      ),
    )
  ).flat();

  return sum(await Promise.all(directories.map((lane) => readLanePendingBytes(lane))));
};
