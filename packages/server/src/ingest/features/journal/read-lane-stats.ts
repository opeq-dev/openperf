import { open, stat } from "node:fs/promises";
import { join } from "node:path";

import { sum } from "radashi";

import { DEAD_DIRECTORY, FRAME_HEADER_BYTES } from "./constants";
import { getSegmentPath } from "./get-segment-path";
import { listEntries } from "./list-entries";
import { listSegments } from "./list-segments";
import { readCursor } from "./read-cursor";

const readSize = async (path: string) => {
  try {
    return (await stat(path)).size;
  } catch {
    return 0;
  }
};

const readEnqueuedAt = async (path: string, offset: number) => {
  try {
    const handle = await open(path, "r");

    try {
      const { buffer, bytesRead } = await handle.read(
        Buffer.alloc(FRAME_HEADER_BYTES),
        0,
        FRAME_HEADER_BYTES,
        offset,
      );

      return bytesRead === FRAME_HEADER_BYTES &&
        Bun.hash.crc32(buffer.subarray(0, 32)) === buffer.readUInt32LE(32)
        ? buffer.readDoubleLE(24)
        : undefined;
    } finally {
      await handle.close();
    }
  } catch {
    return undefined;
  }
};

export const readLaneStats = async (directory: string) => {
  const [cursor, segments, dead] = await Promise.all([
    readCursor(directory),
    listSegments(directory),
    listEntries(join(directory, DEAD_DIRECTORY)),
  ]);
  const pending = segments.filter((segment) => segment >= cursor.segment);
  const [head] = pending;
  const offset = head === cursor.segment ? cursor.offset : 0;

  const [sizes, deadSizes] = await Promise.all([
    Promise.all(pending.map((segment) => readSize(getSegmentPath(directory, segment)))),
    Promise.all(dead.map((name) => readSize(join(directory, DEAD_DIRECTORY, name)))),
  ]);

  const pendingBytes = Math.max(0, sum(sizes) - offset);

  return {
    pendingBytes,
    dead: dead.length,
    deadBytes: sum(deadSizes),
    dropped: cursor.dropped,
    written: cursor.written,
    writtenBytes: cursor.writtenBytes,
    pausedSince: cursor.pausedSince,
    oldestEnqueuedAt:
      head !== undefined && pendingBytes > 0
        ? await readEnqueuedAt(getSegmentPath(directory, head), offset)
        : undefined,
  };
};
