import { open, stat } from "node:fs/promises";

import { getSegmentPath } from "./get-segment-path";
import { listSegments } from "./list-segments";
import { readFrames } from "./read-frames";
import type { Frame, Position } from "./types";

interface CollectBatchParams {
  allocate: (length: number) => Buffer;
  directory: string;
  from: Position;
  maxBytes: number;
  maxFrames: number;
  until?: Position | undefined;
}

interface CollectedBatch {
  bytes: number;
  discarded: number;
  end: Position;
  frames: Frame[];
  full: boolean;
}

interface ReadChunkParams {
  offset: number;
  path: string;
  target: Buffer;
}

const readChunk = async ({ path, offset, target }: ReadChunkParams) => {
  const handle = await open(path, "r");

  try {
    const { bytesRead } = await handle.read(target, 0, target.byteLength, offset);
    return target.subarray(0, bytesRead);
  } finally {
    await handle.close();
  }
};

export const collectBatch = async ({
  allocate,
  directory,
  from,
  until,
  maxBytes,
  maxFrames,
}: CollectBatchParams): Promise<CollectedBatch> => {
  const segments = (await listSegments(directory)).filter(
    (segment) => segment >= from.segment && (!until || segment <= until.segment),
  );
  const batch: CollectedBatch = { frames: [], bytes: 0, discarded: 0, end: from, full: false };

  for (const [index, segment] of segments.entries()) {
    const path = getSegmentPath(directory, segment);
    const sealed = index < segments.length - 1;
    const size = until?.segment === segment ? until.offset : (await stat(path)).size;
    let offset = segment === batch.end.segment ? batch.end.offset : 0;
    let needed = 0;

    while (offset < size) {
      const budget = until ? size - offset : Math.max(maxBytes - batch.bytes, needed);
      const chunk = await readChunk({
        path,
        offset,
        target: allocate(Math.min(size - offset, budget)),
      });
      const read = readFrames(chunk, until ? Infinity : maxFrames - batch.frames.length);
      const reachedEnd = offset + chunk.byteLength >= size;

      batch.frames.push(...read.frames);
      batch.bytes += read.read;
      offset += read.read;
      batch.end = { segment, offset };

      if (read.status === "limit") {
        return { ...batch, full: true };
      }

      if (read.status === "incomplete" && !reachedEnd) {
        if (batch.frames.length > 0) {
          return { ...batch, full: true };
        }

        needed = read.needed;
        continue;
      }

      if (read.status !== "end") {
        if (!sealed) {
          return batch;
        }

        batch.discarded += size - offset;
        offset = size;
        batch.end = { segment, offset };
      }

      if (!until && batch.bytes >= maxBytes) {
        return { ...batch, full: true };
      }
    }

    if (!sealed) {
      return batch;
    }

    batch.end = { segment: segments[index + 1] ?? segment, offset: 0 };
  }

  return batch;
};
