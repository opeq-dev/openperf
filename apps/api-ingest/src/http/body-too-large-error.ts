import { PayloadError } from "@openperf/server/payload";

export class BodyTooLargeError extends PayloadError {
  constructor(limit: number) {
    super({ reason: "too_large", message: `Body exceeds ${limit} bytes after decompression` });
  }
}
