import { BodyTooLargeError } from "./body-too-large-error";
import { MalformedContentEncodingError } from "./malformed-content-encoding-error";
import { UnsupportedContentEncodingError } from "./unsupported-content-encoding-error";

const readLimited = async (stream: ReadableStream<Uint8Array>, maxBytes: number) => {
  const chunks: Uint8Array[] = [];
  let size = 0;

  for await (const chunk of stream) {
    size += chunk.byteLength;

    if (size > maxBytes) {
      throw new BodyTooLargeError(maxBytes);
    }

    chunks.push(chunk);
  }

  return new Uint8Array(Bun.concatArrayBuffers(chunks));
};

export const decompressBody = async (
  request: Request,
  maxBytes: number,
): Promise<Uint8Array<ArrayBuffer>> => {
  const encoding = (request.headers.get("content-encoding") ?? "").trim().toLowerCase();

  if (!["", "gzip", "identity"].includes(encoding)) {
    throw new UnsupportedContentEncodingError(encoding);
  }

  if (!request.body) {
    return new Uint8Array();
  }

  if (encoding !== "gzip") {
    return readLimited(request.body, maxBytes);
  }

  try {
    return await readLimited(request.body.pipeThrough(new DecompressionStream("gzip")), maxBytes);
  } catch (error) {
    if (error instanceof TypeError) {
      throw new MalformedContentEncodingError({ cause: error });
    }

    throw error;
  }
};
