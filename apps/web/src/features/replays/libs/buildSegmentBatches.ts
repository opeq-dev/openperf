import type { ReplayDetail } from "@/libs/api";

import { SEGMENT_BATCH_BYTES, SEGMENT_BATCH_COUNT } from "../constants";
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
        last.bytes + sizeBytes <= SEGMENT_BATCH_BYTES &&
        segment - last.from < SEGMENT_BATCH_COUNT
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
