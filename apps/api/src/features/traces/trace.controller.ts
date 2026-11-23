import { Controller, Get, Inject, Param, Query, Req } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import type { TelemetryContext } from "@openperf/server/clickhouse";
import { TRACE_ERROR_LIMIT } from "@openperf/server/errors";
import type { Database } from "@openperf/server/postgres";
import {
  findTrace,
  listTraces,
  readTraceSeries,
  TRACE_LOG_LIMIT,
  TRACE_SPAN_LIMIT,
  type TraceDetail,
  traceDetailSchema,
  traceIdSchema,
  type TraceSeries,
  traceSeriesSchema,
  traceSummarySchema,
} from "@openperf/server/traces";

import { Access, type AuthenticatedRequest } from "../../common/auth";
import { ApiErrors, ApiResult } from "../../common/http";
import { cursorPage } from "../../common/schema";
import { TELEMETRY_CONTEXT } from "../../common/stores";
import { RequestScope } from "../organizations";
import { type TraceQuery, traceQueryDto, type TraceSeriesQuery, traceSeriesQueryDto } from "./dto";

@ApiErrors()
@ApiTags("Traces")
@Access("read")
@Controller("api/v1/traces")
export class TraceController {
  constructor(
    @Inject(TELEMETRY_CONTEXT) private readonly telemetry: TelemetryContext,
    @InjectDrizzle() private readonly database: Database,
    private readonly scope: RequestScope,
  ) {}

  private async resolveProjectIds(request: AuthenticatedRequest, selected?: readonly string[]) {
    const [projectIds] = await Promise.all([
      this.scope.projectIds(request),
      this.scope.projectIds(request, selected),
    ]);

    return projectIds;
  }

  @Get()
  @ApiOperation({
    summary: "List traces",
    description:
      "Returns a cursor-paginated list of traces matching the selected projects, filters and time range.",
  })
  @ApiResult(cursorPage(traceSummarySchema))
  async findAll(
    @Query({ schema: traceQueryDto }) query: TraceQuery,
    @Req() request: AuthenticatedRequest,
  ) {
    return listTraces({
      context: this.telemetry,
      projectIds: await this.resolveProjectIds(request, query.projectIds),
      filter: query,
      limit: query.limit,
      cursor: query.cursor,
    });
  }

  @Get("series")
  @ApiOperation({
    summary: "Get trace time series",
    description: "Returns bucketed trace volume and latency percentiles over time.",
  })
  @ApiResult(traceSeriesSchema)
  async series(
    @Query({ schema: traceSeriesQueryDto }) query: TraceSeriesQuery,
    @Req() request: AuthenticatedRequest,
  ): Promise<TraceSeries> {
    return readTraceSeries({
      context: this.telemetry,
      projectIds: await this.resolveProjectIds(request, query.projectIds),
      filter: query,
    });
  }

  @Get(":traceId")
  @ApiOperation({
    summary: "Get a trace",
    description: "Returns a trace with its spans, correlated logs and correlated errors.",
  })
  @ApiResult(traceDetailSchema)
  async findOne(
    @Param("traceId", { schema: traceIdSchema }) traceId: string,
    @Req() request: AuthenticatedRequest,
  ): Promise<TraceDetail> {
    return findTrace({
      context: this.telemetry,
      database: this.database,
      projectIds: await this.scope.projectIds(request),
      traceId,
      spanLimit: TRACE_SPAN_LIMIT,
      logLimit: TRACE_LOG_LIMIT,
      errorLimit: TRACE_ERROR_LIMIT,
    });
  }
}
