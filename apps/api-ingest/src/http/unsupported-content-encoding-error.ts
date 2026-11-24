import { PayloadError } from "@openperf/server/payload";

export class UnsupportedContentEncodingError extends PayloadError {
  constructor(encoding: string) {
    super({ reason: "unsupported", message: `Unsupported content encoding: ${encoding}` });
  }
}
