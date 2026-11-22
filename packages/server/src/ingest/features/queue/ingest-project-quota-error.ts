export class IngestProjectQuotaError extends Error {
  constructor(readonly retryAfterMs: number) {
    super("INGEST_PROJECT_QUOTA_EXCEEDED");
    this.name = "IngestProjectQuotaError";
  }
}
