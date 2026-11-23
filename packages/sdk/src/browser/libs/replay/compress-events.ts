import { gzipSync } from "fflate";

import type { ReplayEvent } from "./types";

export interface CompressEventsParams {
  events: ReplayEvent[];
  sync: boolean;
}

export const compressEvents = async ({ events, sync }: CompressEventsParams): Promise<BlobPart> => {
  const json = JSON.stringify(events);

  if (sync || typeof CompressionStream === "undefined") {
    return gzipSync(new TextEncoder().encode(json));
  }

  return await new Response(
    new Blob([json]).stream().pipeThrough(new CompressionStream("gzip")),
  ).blob();
};
