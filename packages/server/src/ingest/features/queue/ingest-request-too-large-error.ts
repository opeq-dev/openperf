export class IngestRequestTooLargeError extends Error {
  constructor() {
    super("INGEST_REQUEST_TOO_LARGE");
    this.name = "IngestRequestTooLargeError";
  }
}
