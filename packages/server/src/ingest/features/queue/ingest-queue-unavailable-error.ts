export class IngestQueueUnavailableError extends Error {
  constructor(options?: ErrorOptions) {
    super("INGEST_QUEUE_UNAVAILABLE", options);
    this.name = "IngestQueueUnavailableError";
  }
}
