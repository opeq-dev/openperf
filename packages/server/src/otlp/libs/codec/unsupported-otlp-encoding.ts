export class UnsupportedOtlpEncodingError extends Error {
  constructor(contentType: string) {
    super(`Unsupported OTLP content type: ${contentType}`);
    this.name = "UnsupportedOtlpEncodingError";
  }
}
