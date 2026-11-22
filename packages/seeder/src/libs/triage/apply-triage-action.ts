import { faker } from "@faker-js/faker/locale/en";
import type { AuditActor } from "@openperf/server/audit";
import type { ClickhouseConnection } from "@openperf/server/clickhouse";
import { updateErrorGroupStatus } from "@openperf/server/errors";
import { type Database, errorGroup } from "@openperf/server/postgres";
import { and, inArray } from "drizzle-orm";

import type { TriageAction } from "./types";

interface ApplyTriageActionParams {
  action: TriageAction;
  author: AuditActor;
  connection: ClickhouseConnection;
  database: Database;
  fingerprints: ReadonlyMap<string, string>;
  organizationId: string;
  projectIds: readonly string[];
}

export const applyTriageAction = async (params: ApplyTriageActionParams) => {
  const fingerprints = params.action.keys.flatMap((key) => params.fingerprints.get(key) ?? []);

  if (fingerprints.length === 0) {
    return [];
  }

  const groups = await params.database
    .select({ id: errorGroup.id })
    .from(errorGroup)
    .where(
      and(
        inArray(errorGroup.projectId, params.projectIds),
        inArray(errorGroup.fingerprint, fingerprints),
      ),
    );

  return updateErrorGroupStatus({
    audit: {
      actor: params.author,
      organizationId: params.organizationId,
      oauthClient: null,
      source: "web",
      ip: faker.internet.ip(),
      userAgent: faker.internet.userAgent(),
      requestId: faker.string.uuid(),
    },
    cache: { invalidate: () => Promise.resolve() },
    clickhouse: params.connection,
    database: params.database,
    ids: groups.map((group) => group.id),
    projectIds: [...params.projectIds],
    status: params.action.status,
    now: new Date(params.action.atMs),
  });
};
