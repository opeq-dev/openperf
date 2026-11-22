export class MalformedOtlpBodyError extends Error {
  constructor() {
    super("Malformed OTLP payload");
    this.name = "MalformedOtlpBodyError";
  }
}
