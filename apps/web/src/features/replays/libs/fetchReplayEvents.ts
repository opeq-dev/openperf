import { client } from "@/libs/api";

import { isReplayEvent } from "./isReplayEvent";
import { splitReplayFrames } from "./splitReplayFrames";
import type { ReplayEvent, SegmentRange } from "./types";

interface FetchReplayEventsParams {
  range: SegmentRange;
  sessionId: string;
  signal: AbortSignal;
}

const decodeFrame = async (frame: Uint8Array<ArrayBuffer>): Promise<ReplayEvent[]> => {
  const events: unknown = await new Response(
    new Blob([frame]).stream().pipeThrough(new DecompressionStream("gzip")),
  ).json();

  return Array.isArray(events) ? events.filter((event) => isReplayEvent(event)) : [];
};

export const fetchReplayEvents = async ({
  range,
  sessionId,
  signal,
}: FetchReplayEventsParams): Promise<ReplayEvent[]> => {
  const { data } = await client.get<ArrayBuffer, unknown, true>({
    url: "/api/v1/replays/{sessionId}/segments",
    path: { sessionId },
    query: { ...range },
    parseAs: "arrayBuffer",
    signal,
    throwOnError: true,
  });

  return (
    await Promise.all(splitReplayFrames(new Uint8Array(data)).map((frame) => decodeFrame(frame)))
  ).flat();
};
