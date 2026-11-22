import { Injectable } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import { ReadCache } from "@openperf/server/clickhouse";
import { findErrorGroup, updateErrorGroupStatus } from "@openperf/server/errors";
import type { Database } from "@openperf/server/postgres";
import type { ErrorGroupStatus } from "@openperf/shared";

import { readAuditContext } from "../../common/audit";
import { ClickhouseConnection } from "../../common/stores";

interface RequireOneParams {
  id: string;
  projectIds: readonly string[];
}

interface SetStatusParams {
  ids: readonly string[];
  projectIds: readonly string[];
  status: ErrorGroupStatus;
}

@Injectable()
export class ErrorGroupService {
  constructor(
    @InjectDrizzle() private readonly database: Database,
    private readonly clickhouse: ClickhouseConnection,
    private readonly cache: ReadCache,
  ) {}

  requireOne(params: RequireOneParams) {
    return findErrorGroup({ database: this.database, ...params });
  }

  setStatus(params: SetStatusParams) {
    return updateErrorGroupStatus({
      ...params,
      audit: readAuditContext(),
      cache: this.cache,
      clickhouse: this.clickhouse,
      database: this.database,
    });
  }
}
