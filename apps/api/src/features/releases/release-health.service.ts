import { Inject, Injectable } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import type { TelemetryContext } from "@openperf/server/clickhouse";
import type { Database } from "@openperf/server/postgres";
import {
  listReleaseNewIssues,
  listReleaseProjects,
  readReleaseHealth,
  readReleaseSeries,
} from "@openperf/server/releases";

import { TELEMETRY_CONTEXT } from "../../common/stores";
import { ReleaseService } from "./release.service";
import type { ReleaseAccess } from "./types";

interface GetHealthParams extends ReleaseAccess {
  environment?: readonly string[] | undefined;
}

interface GetSeriesParams extends ReleaseAccess {
  buckets: number;
  environment?: readonly string[] | undefined;
  from: string;
  to: string;
}

interface ListIssuesParams extends ReleaseAccess {
  environment?: readonly string[] | undefined;
  limit: number;
  offset: number;
}

@Injectable()
export class ReleaseHealthService {
  constructor(
    @InjectDrizzle() private readonly database: Database,
    @Inject(TELEMETRY_CONTEXT) private readonly telemetry: TelemetryContext,
    private readonly releases: ReleaseService,
  ) {}

  private async listComponents(params: ReleaseAccess) {
    return listReleaseProjects({
      database: this.database,
      releaseIds: [(await this.releases.requireOne(params)).id],
    });
  }

  async getHealth(params: GetHealthParams) {
    return readReleaseHealth({
      context: this.telemetry,
      database: this.database,
      components: await this.listComponents(params),
      environment: params.environment,
    });
  }

  async listIssues(params: ListIssuesParams) {
    return listReleaseNewIssues({
      context: this.telemetry,
      components: await this.listComponents(params),
      environment: params.environment,
      limit: params.limit,
      offset: params.offset,
    });
  }

  async getSeries(params: GetSeriesParams) {
    return readReleaseSeries({
      context: this.telemetry,
      refs: await this.listComponents(params),
      environment: params.environment,
      from: params.from,
      to: params.to,
      buckets: params.buckets,
    });
  }
}
