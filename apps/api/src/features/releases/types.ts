import type { release } from "@openperf/server/postgres";

export interface ErrorGroupRef {
  fingerprint: string;
  id: string;
  projectId: string;
}

export interface ReleaseAccess {
  id: string;
  organizationId: string;
  userId: null | string;
}

export type ReleaseRow = typeof release.$inferSelect;

export interface Seen {
  component: { ref: null | string; version: string };
  release: { id: string; version: string };
  seenAt: string;
}
