import { PayloadError } from "../../../platform/payload";

export class UnsupportedOtlpEncodingError extends PayloadError {
  constructor(contentType: string) {
    super({ reason: "unsupported", message: `Unsupported OTLP content type: ${contentType}` });
  }
}
