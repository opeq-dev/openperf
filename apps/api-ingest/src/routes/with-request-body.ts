import { createJsonError } from "../http/create-json-error";
import { decompressBody } from "../http/decompress-body";
import type { InFlightBytes } from "../http/in-flight-bytes";

interface WithRequestBodyParams {
  handle: (body: Uint8Array<ArrayBuffer>) => Promise<Response>;
  inFlight?: InFlightBytes | undefined;
  maxBodyBytes: number;
  request: Request;
}

const overloaded = (request: Request) =>
  createJsonError({
    status: 503,
    message: "Ingestion is overloaded",
    request,
    retryAfterMs: 1000,
  });

export const withRequestBody = async ({
  request,
  maxBodyBytes,
  inFlight,
  handle,
}: WithRequestBodyParams): Promise<Response> => {
  const reservation = inFlight?.reserve(request);

  if (inFlight && !reservation) {
    return overloaded(request);
  }

  try {
    const body = await decompressBody(request, maxBodyBytes);

    if (reservation && !reservation.adjust(body.byteLength)) {
      return overloaded(request);
    }

    return await handle(body);
  } finally {
    reservation?.release();
  }
};
