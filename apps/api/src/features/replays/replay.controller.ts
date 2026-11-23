import {
  BadRequestException,
  Controller,
  Get,
  Inject,
  Param,
  Query,
  Req,
  Res,
} from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import { ApiExcludeEndpoint, ApiOperation, ApiTags } from "@nestjs/swagger";
import type { TelemetryContext } from "@openperf/server/clickhouse";
import type { Database } from "@openperf/server/postgres";
import {
  findReplay,
  listReplays,
  readReplaySegments,
  type ReplayDetail,
  replayDetailSchema,
  replaySessionIdSchema,
  replaySummarySchema,
} from "@openperf/server/replays";
import type { S3Client } from "bun";
import type { FastifyReply } from "fastify";

import { Access, type AuthenticatedRequest } from "../../common/auth";
import { ApiErrors, ApiResult, buildApiError } from "../../common/http";
import { cursorPage } from "../../common/schema";
import { OBJECT_STORAGE, TELEMETRY_CONTEXT } from "../../common/stores";
import { RequestScope } from "../organizations";
import {
  type ReplayQuery,
  replayQueryDto,
  type ReplaySegmentsQuery,
  replaySegmentsQueryDto,
} from "./dto";

@ApiErrors()
@ApiTags("Replays")
@Access("read")
@Controller("api/v1/replays")
export class ReplayController {
  constructor(
    @Inject(TELEMETRY_CONTEXT) private readonly telemetry: TelemetryContext,
    @Inject(OBJECT_STORAGE) private readonly storage: null | S3Client,
    @InjectDrizzle() private readonly database: Database,
    private readonly scope: RequestScope,
  ) {}

  @Get()
  @ApiOperation({
    summary: "List replays",
    description:
      "Returns a cursor-paginated list of recorded sessions matching the selected projects, filters and time range.",
  })
  @ApiResult(cursorPage(replaySummarySchema))
  async findAll(
    @Query({ schema: replayQueryDto }) query: ReplayQuery,
    @Req() request: AuthenticatedRequest,
  ) {
    return listReplays({
      context: this.telemetry,
      projectIds: await this.scope.projectIds(request, query.projectIds),
      filter: {
        from: query.from,
        to: query.to,
        environments: query.environment,
        query: query.search,
        outcomes: query.outcome,
      },
      limit: query.limit,
      cursor: query.cursor,
      nowMs: Date.now(),
    });
  }

  @Get(":sessionId")
  @ApiOperation({
    summary: "Get a replay",
    description:
      "Returns one recorded session with its user, device, segments and the errors and logs linked to it.",
  })
  @ApiResult(replayDetailSchema)
  async findOne(
    @Param("sessionId", { schema: replaySessionIdSchema }) sessionId: string,
    @Req() request: AuthenticatedRequest,
  ): Promise<ReplayDetail> {
    return findReplay({
      context: this.telemetry,
      database: this.database,
      nowMs: Date.now(),
      projectIds: await this.scope.projectIds(request),
      sessionId,
    });
  }

  @Get(":sessionId/segments")
  @ApiExcludeEndpoint()
  async readSegments(
    @Param("sessionId", { schema: replaySessionIdSchema }) sessionId: string,
    @Query({ schema: replaySegmentsQueryDto }) query: ReplaySegmentsQuery,
    @Req() request: AuthenticatedRequest,
    @Res() reply: FastifyReply,
  ) {
    if (!this.storage) {
      throw new BadRequestException(
        buildApiError("STORAGE_NOT_CONFIGURED", "Replay storage is not configured on this server"),
      );
    }

    return reply
      .type("application/octet-stream")
      .header("cache-control", "private, max-age=3600")
      .header("x-content-type-options", "nosniff")
      .send(
        Buffer.from(
          await readReplaySegments({
            context: this.telemetry,
            from: query.from,
            nowMs: Date.now(),
            projectIds: await this.scope.projectIds(request),
            sessionId,
            storage: this.storage,
            to: query.to,
          }),
        ),
      );
  }
}
