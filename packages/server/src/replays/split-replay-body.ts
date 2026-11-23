import { REPLAY_HEADER_MAX_BYTES } from "./constants";
import { MalformedReplayError } from "./malformed-replay-error";
import {
  type ReplaySegmentHeader,
  replaySegmentHeaderSchema,
} from "./replay-segment-header-schema";

interface SplitReplayBody {
  header: ReplaySegmentHeader;
  payload: Uint8Array<ArrayBuffer>;
}

const parseHeader = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new MalformedReplayError("Replay segment header is not JSON", { cause: error });
  }
};

export const splitReplayBody = (body: Uint8Array<ArrayBuffer>): SplitReplayBody => {
  const headerEnd = body.subarray(0, REPLAY_HEADER_MAX_BYTES).indexOf(10);

  if (headerEnd === -1) {
    throw new MalformedReplayError("Replay segment has no header line");
  }

  const header = replaySegmentHeaderSchema.safeParse(
    parseHeader(new TextDecoder().decode(body.subarray(0, headerEnd))),
  );

  if (!header.success) {
    throw new MalformedReplayError("Replay segment header is invalid", { cause: header.error });
  }

  return { header: header.data, payload: body.subarray(headerEnd + 1) };
};
