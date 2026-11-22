export class IngestQueueFullError extends Error {
  constructor() {
    super("INGEST_QUEUE_FULL");
    this.name = "IngestQueueFullError";
  }
}
