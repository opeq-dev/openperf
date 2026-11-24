import { PayloadError } from "@openperf/server/payload";

export class MalformedContentEncodingError extends PayloadError {
  constructor(cause: unknown) {
    super({ reason: "malformed", message: "Malformed compressed body", cause });
  }
}
