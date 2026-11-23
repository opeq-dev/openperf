import { MalformedReplayError } from "./malformed-replay-error";
import { ReplayTooLargeError } from "./replay-too-large-error";

interface MeasureGzipSizeParams {
  maxBytes: number;
  payload: Uint8Array<ArrayBuffer>;
}

export const measureGzipSize = async ({ maxBytes, payload }: MeasureGzipSizeParams) => {
  let size = 0;

  try {
    for await (const chunk of new Blob([payload])
      .stream()
      .pipeThrough(new DecompressionStream("gzip"))) {
      size += chunk.byteLength;

      if (size > maxBytes) {
        throw new ReplayTooLargeError(maxBytes);
      }
    }
  } catch (error) {
    if (error instanceof TypeError) {
      throw new MalformedReplayError("Replay segment events are not gzip", { cause: error });
    }

    throw error;
  }

  return size;
};
