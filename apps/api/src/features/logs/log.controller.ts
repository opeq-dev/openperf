import { Controller, Get, Inject, Query, Req } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import type { TelemetryContext } from "@openperf/server/clickhouse";
import {
  listLogs,
  logEventSchema,
  type LogSeries,
  logSeriesSchema,
  readLogSeries,
} from "@openperf/server/logs";

import { Access, type AuthenticatedRequest } from "../../common/auth";
import { ApiErrors, ApiResult } from "../../common/http";
import { cursorPage } from "../../common/schema";
import { TELEMETRY_CONTEXT } from "../../common/stores";
import { RequestScope } from "../organizations";
import { type LogQuery, logQueryDto, type LogSeriesQuery, logSeriesQueryDto } from "./dto";

@ApiErrors()
@ApiTags("Logs")
@Access("read")
@Controller("api/v1/logs")
export class LogController {
  constructor(
    @Inject(TELEMETRY_CONTEXT) private readonly telemetry: TelemetryContext,
    private readonly scope: RequestScope,
  ) {}

  private async buildFilter<Query extends LogQuery | LogSeriesQuery>(
    request: AuthenticatedRequest,
    query: Query,
  ) {
    return {
      ...query,
      session: query.sessionId
        ? { id: query.sessionId, projectIds: await this.scope.projectIds(request) }
        : undefined,
    };
  }

  @Get()
  @ApiOperation({
    summary: "List logs",
    description:
      "Returns a cursor-paginated list of log events matching the selected projects, filters and time range.",
  })
  @ApiResult(cursorPage(logEventSchema))
  async findAll(
    @Query({ schema: logQueryDto }) query: LogQuery,
    @Req() request: AuthenticatedRequest,
  ) {
    return listLogs({
      context: this.telemetry,
      projectIds: await this.scope.projectIds(request, query.projectIds),
      filter: await this.buildFilter(request, query),
      cursor: query.cursor,
      limit: query.limit,
    });
  }

  @Get("series")
  @ApiOperation({
    summary: "Get log time series",
    description: "Returns bucketed log volume over time by severity level.",
  })
  @ApiResult(logSeriesSchema)
  async series(
    @Query({ schema: logSeriesQueryDto }) query: LogSeriesQuery,
    @Req() request: AuthenticatedRequest,
  ): Promise<LogSeries> {
    return readLogSeries({
      context: this.telemetry,
      projectIds: await this.scope.projectIds(request, query.projectIds),
      filter: await this.buildFilter(request, query),
    });
  }
}
