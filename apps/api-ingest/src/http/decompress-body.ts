import { gunzipBytes, limitBytes } from "@openperf/server/payload";

import { BodyTooLargeError } from "./body-too-large-error";
import { MalformedContentEncodingError } from "./malformed-content-encoding-error";
import { UnsupportedContentEncodingError } from "./unsupported-content-encoding-error";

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
