export const getQueueKeys = (table: string) => {
  return {
    queue: `ingest:queue:${table}`,
    processing: `ingest:processing:${table}`,
    batches: `ingest:batch:${table}`,
    leases: `ingest:leases:${table}`,
    retry: `ingest:retry:${table}`,
    dead: `ingest:dead:${table}`,
    depth: `ingest:depth:${table}`,
  };
};
