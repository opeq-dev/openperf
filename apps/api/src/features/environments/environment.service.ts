import { Injectable } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import { buildRollupValues, ReadCache, readText } from "@openperf/server/clickhouse";
import { type Database, hiddenEnvironment } from "@openperf/server/postgres";
import { eq } from "drizzle-orm";
import { unique } from "radashi";

import { AuditService, buildChanges } from "../../common/audit";
import { mergeEnvironments } from "./libs";
import type { EnvironmentList } from "./response";

interface ListParams {
  from: string;
  organizationId: string;
  projectIds: string[];
  to: string;
}

interface SetHiddenParams {
  organizationId: string;
  values: readonly string[];
}

@Injectable()
export class EnvironmentService {
  constructor(
    private readonly cache: ReadCache,
    @InjectDrizzle() private readonly database: Database,
    private readonly auditLog: AuditService,
  ) {}

  async list({ projectIds, from, to, organizationId }: ListParams): Promise<EnvironmentList> {
    const [rows, hiddenRows] = await Promise.all([
      projectIds.length === 0
        ? []
        : this.cache.read({
            ...buildRollupValues({ column: "environment", projectIds }),
            projectIds,
            window: this.cache.resolveWindow({ from, to }),
          }),
      this.database
        .select({ value: hiddenEnvironment.value })
        .from(hiddenEnvironment)
        .where(eq(hiddenEnvironment.organizationId, organizationId)),
    ]);

    return mergeEnvironments({
      environments: rows.map((row) => readText(row.value)),
      hidden: hiddenRows.map((row) => row.value),
    });
  }

  async setHidden({ organizationId, values }: SetHiddenParams): Promise<string[]> {
    const sorted = unique(values).toSorted();

    const before = await this.database.transaction(async (tx) => {
      const existing = await tx
        .select({ value: hiddenEnvironment.value })
        .from(hiddenEnvironment)
        .where(eq(hiddenEnvironment.organizationId, organizationId));

      await tx
        .delete(hiddenEnvironment)
        .where(eq(hiddenEnvironment.organizationId, organizationId));

      if (sorted.length > 0) {
        await tx
          .insert(hiddenEnvironment)
          .values(sorted.map((value) => ({ organizationId, value })));
      }

      return existing.map((row) => row.value).toSorted();
    });

    await this.auditLog.record({
      action: "environment.updated",
      details: buildChanges({ hidden: before }, { hidden: sorted }),
    });

    return sorted;
  }
}
