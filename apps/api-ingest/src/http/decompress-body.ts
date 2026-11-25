import { gunzipBytes, limitBytes } from "@openperf/server/payload";

import { BodyTooLargeError } from "./body-too-large-error";
import { MalformedContentEncodingError } from "./malformed-content-encoding-error";
import { readContentLength } from "./read-content-length";
import { UnsupportedContentEncodingError } from "./unsupported-content-encoding-error";

export const decompressBody = async (
  request: Request,
  maxBytes: number,
): Promise<Uint8Array<ArrayBuffer>> => {
  const encoding = (request.headers.get("content-encoding") ?? "").trim().toLowerCase();

  if (!["", "gzip", "identity"].includes(encoding)) {
    throw new UnsupportedContentEncodingError(encoding);
  }

  const contentLength = readContentLength(request);

  if (contentLength !== null && contentLength > maxBytes) {
    throw new BodyTooLargeError(maxBytes);
  }

  if (!request.body) {
    return new Uint8Array();
  }

  if (encoding !== "gzip" && contentLength !== null) {
    const bytes = new Uint8Array(await request.arrayBuffer());

    if (bytes.byteLength > maxBytes) {
      throw new BodyTooLargeError(maxBytes);
    }

    return bytes;
  }

  const createTooLarge = () => new BodyTooLargeError(maxBytes);

  return new Uint8Array(
    Bun.concatArrayBuffers(
      await Array.fromAsync(
        encoding === "gzip"
          ? gunzipBytes({
              createMalformed: (cause) => new MalformedContentEncodingError(cause),
              createTooLarge,
              maxBytes,
              stream: request.body,
            })
          : limitBytes({ createError: createTooLarge, maxBytes, stream: request.body }),
      ),
    ),
  );
};
