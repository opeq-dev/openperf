export class MalformedContentEncodingError extends Error {
  constructor(options: ErrorOptions) {
    super("Malformed compressed OTLP payload", options);
  }
}
