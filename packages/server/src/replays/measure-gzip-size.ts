import { gunzipBytes } from "../platform/payload";
import { MalformedReplayError } from "./malformed-replay-error";
import { ReplayTooLargeError } from "./replay-too-large-error";

interface MeasureGzipSizeParams {
  maxBytes: number;
  payload: Uint8Array<ArrayBuffer>;
}

export const measureGzipSize = async ({ maxBytes, payload }: MeasureGzipSizeParams) => {
  let size = 0;

  for await (const chunk of gunzipBytes({
    createMalformed: (cause) => {
      return new MalformedReplayError("Replay segment events are not gzip", { cause });
    },
    createTooLarge: () => new ReplayTooLargeError(maxBytes),
    maxBytes,
    stream: new Blob([payload]).stream(),
  })) {
    size += chunk.byteLength;
  }

  return size;
};
