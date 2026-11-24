import { limitBytes } from "./limit-bytes";

interface GunzipBytesParams {
  createMalformed: (cause: TypeError) => Error;
  createTooLarge: () => Error;
  maxBytes: number;
  stream: ReadableStream<Uint8Array<ArrayBuffer>>;
}

export const gunzipBytes = async function* ({
  createMalformed,
  createTooLarge,
  maxBytes,
  stream,
}: GunzipBytesParams) {
  try {
    yield* limitBytes({
      createError: createTooLarge,
      maxBytes,
      stream: stream.pipeThrough(new DecompressionStream("gzip")),
    });
  } catch (error) {
    throw error instanceof TypeError ? createMalformed(error) : error;
  }
};
