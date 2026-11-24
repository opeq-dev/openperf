import { REPLAY_SEGMENT_BATCH_BYTES, REPLAY_SEGMENT_BATCH_COUNT } from "@openperf/shared/replays";

import type { ReplayDetail } from "@/libs/api";

import type { SegmentRange } from "./types";

interface Batch extends SegmentRange {
  bytes: number;
}

export const buildSegmentBatches = (segments: ReplayDetail["segments"]): SegmentRange[] => {
  return segments
    .reduce<Batch[]>((batches, { segment, sizeBytes }) => {
      const last = batches.at(-1);

      if (
        last &&
        segment === last.to + 1 &&
        last.bytes + sizeBytes <= REPLAY_SEGMENT_BATCH_BYTES &&
        segment - last.from < REPLAY_SEGMENT_BATCH_COUNT
      ) {
        last.to = segment;
        last.bytes += sizeBytes;
      } else {
        batches.push({ from: segment, to: segment, bytes: sizeBytes });
      }

      return batches;
    }, [])
    .map(({ from, to }) => ({ from, to }));
};
