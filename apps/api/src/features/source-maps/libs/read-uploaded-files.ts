import { PayloadTooLargeException } from "@nestjs/common";
import type { FastifyRequest } from "fastify";

import { buildApiError, toHttpException } from "../../../common/http";
import type { UploadedSourceMap } from "../types";

export const readUploadedFiles = async function* (
  request: FastifyRequest,
  maxBytes: number,
): AsyncGenerator<UploadedSourceMap> {
  let totalBytes = 0;

  try {
    for await (const part of request.files()) {
      const content = await part.toBuffer();
      totalBytes += content.length;

      if (totalBytes > maxBytes) {
        throw new PayloadTooLargeException(
          buildApiError("UPLOAD_TOO_LARGE", "The source maps exceed the total upload size limit"),
        );
      }

      yield { filename: part.filename, content };
    }
  } catch (error) {
    throw toHttpException(error);
  }
};
