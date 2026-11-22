import { Inject, Injectable } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import type { TelemetryContext } from "@openperf/server/clickhouse";
import { type Database, release, releaseProject } from "@openperf/server/postgres";
import { listFingerprintVersions } from "@openperf/server/releases";
import { and, eq, inArray } from "drizzle-orm";
import { alphabetical, mapify } from "radashi";

import { TELEMETRY_CONTEXT } from "../../common/stores";
import type { ErrorRelease, ErrorReleases } from "./response";
import type { ErrorGroupRef, Seen } from "./types";

const toErrorRelease = (seen: Seen): ErrorRelease => ({
  id: seen.release.id,
  version: seen.release.version,
  projectVersion: seen.component.version,
  ref: seen.component.ref,
  seenAt: seen.seenAt,
});

@Injectable()
export class ErrorReleaseService {
  constructor(
    @InjectDrizzle() private readonly database: Database,
    @Inject(TELEMETRY_CONTEXT) private readonly telemetry: TelemetryContext,
  ) {}

  private async findSeen(group: ErrorGroupRef) {
    const versions = await listFingerprintVersions({
      context: this.telemetry,
      projectId: group.projectId,
      fingerprint: group.fingerprint,
    });

    if (versions.length === 0) {
      return { first: null, last: null };
    }

    const registered = await this.database
      .select({
        component: { version: releaseProject.version, ref: releaseProject.ref },
        release: { id: release.id, version: release.version },
      })
      .from(releaseProject)
      .innerJoin(release, eq(release.id, releaseProject.releaseId))
      .where(
        and(
          eq(releaseProject.projectId, group.projectId),
          inArray(
            releaseProject.version,
            versions.map((item) => item.version),
          ),
        ),
      );

    const byVersion = mapify(registered, (row) => row.component.version);

    const known = versions.flatMap((item) => {
      const row = byVersion.get(item.version);
      return row ? [{ ...item, row }] : [];
    });

    const earliest = alphabetical(known, (item) => item.firstSeenAt)[0];
    const latest = alphabetical(known, (item) => item.lastSeenAt, "desc")[0];

    return {
      first: earliest ? { seenAt: earliest.firstSeenAt, ...earliest.row } : null,
      last: latest ? { seenAt: latest.lastSeenAt, ...latest.row } : null,
    };
  }

  async findReleases(group: ErrorGroupRef): Promise<ErrorReleases> {
    const seen = await this.findSeen(group);

    return {
      first: seen.first ? toErrorRelease(seen.first) : null,
      last: seen.last ? toErrorRelease(seen.last) : null,
    };
  }
}
