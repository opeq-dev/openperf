import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  Req,
} from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import type { TelemetryContext } from "@openperf/server/clickhouse";
import {
  countSeriesSchema,
  errorEventSeriesSchema,
  errorGroupSchema,
  errorGroupTriageSchema,
  errorOccurrenceNavigationSchema,
  errorWindowStatsSchema,
  listErrorGroups,
  readErrorEventSeries,
  readErrorFacts,
  readErrorOccurrence,
  readErrorSeries,
  readErrorWindowStats,
} from "@openperf/server/errors";
import type { Database } from "@openperf/server/postgres";
import { findReleaseRefs } from "@openperf/server/releases";
import { z } from "zod";

import { Access, type AuthenticatedRequest, getActor } from "../../common/auth";
import { ApiErrors, ApiResult } from "../../common/http";
import { offsetPage } from "../../common/schema";
import { TELEMETRY_CONTEXT } from "../../common/stores";
import { RequestScope } from "../organizations";
import {
  type ErrorEventSeriesQuery,
  errorEventSeriesQueryDto,
  type ErrorIssueCreate,
  errorIssueCreateDto,
  type ErrorOccurrenceQuery,
  errorOccurrenceQueryDto,
  type ErrorSeriesQuery,
  errorSeriesQueryDto,
  type ErrorsQuery,
  errorsQueryDto,
  type ErrorStatsQuery,
  errorStatsQueryDto,
  type ErrorStatusUpdate,
  errorStatusUpdateDto,
} from "./dto";
import { ErrorGroupService } from "./error-group.service";
import { ErrorIssueService } from "./error-issue.service";
import {
  type ErrorGroupDetail,
  errorGroupDetailResponse,
  errorGroupIssueResponse,
} from "./response";

@ApiErrors()
@ApiTags("Errors")
@Access("read")
@Controller("api/v1/errors")
export class ErrorController {
  constructor(
    @Inject(TELEMETRY_CONTEXT) private readonly telemetry: TelemetryContext,
    @InjectDrizzle() private readonly database: Database,
    private readonly groups: ErrorGroupService,
    private readonly issues: ErrorIssueService,
    private readonly scope: RequestScope,
  ) {}

  private async findGroup(request: AuthenticatedRequest, id: string) {
    return this.groups.requireOne({ projectIds: await this.scope.projectIds(request), id });
  }

  @Get()
  @ApiOperation({
    summary: "List errors",
    description:
      "Returns a paginated list of error groups matching the active filters and time range.",
  })
  @ApiResult(offsetPage(errorGroupSchema))
  async findAll(
    @Query({ schema: errorsQueryDto }) query: ErrorsQuery,
    @Req() request: AuthenticatedRequest,
  ) {
    const projectIds = await this.scope.projectIds(request, query.projectIds);

    return listErrorGroups({
      context: this.telemetry,
      projectIds,
      filter: {
        ...query,
        release: await findReleaseRefs({
          database: this.database,
          projectIds,
          versions: query.release,
        }),
      },
    });
  }

  @Get("series")
  @ApiOperation({
    summary: "Get error event series",
    description:
      "Returns error event counts over time in buckets for the selected projects and filters.",
  })
  @ApiResult(errorEventSeriesSchema)
  async findSeries(
    @Query({ schema: errorEventSeriesQueryDto }) query: ErrorEventSeriesQuery,
    @Req() request: AuthenticatedRequest,
  ) {
    const projectIds = await this.scope.projectIds(request, query.projectIds);

    return readErrorEventSeries({
      context: this.telemetry,
      projectIds,
      buckets: query.buckets,
      filter: {
        ...query,
        release: await findReleaseRefs({
          database: this.database,
          projectIds,
          versions: query.release,
        }),
      },
    });
  }

  @Get(":id/occurrence")
  @ApiOperation({
    summary: "Get an error occurrence",
    description:
      "Returns a single error event occurrence for a group with navigation cursors to adjacent events.",
  })
  @ApiResult(errorOccurrenceNavigationSchema)
  async findOccurrence(
    @Param("id") id: string,
    @Query({ schema: errorOccurrenceQueryDto }) query: ErrorOccurrenceQuery,
    @Req() request: AuthenticatedRequest,
  ) {
    const group = await this.findGroup(request, id);

    return readErrorOccurrence({
      context: this.telemetry,
      projectId: group.projectId,
      fingerprint: group.fingerprint,
      from: query.from,
      to: query.to,
      eventId: query.eventId,
      bucketFrom: query.bucketFrom,
      bucketTo: query.bucketTo,
    });
  }

  @Get(":id/stats")
  @ApiOperation({
    summary: "Get error stats",
    description:
      "Returns event count, affected users and tag breakdowns for an error group within a time window.",
  })
  @ApiResult(errorWindowStatsSchema)
  async stats(
    @Param("id") id: string,
    @Query({ schema: errorStatsQueryDto }) query: ErrorStatsQuery,
    @Req() request: AuthenticatedRequest,
  ) {
    const group = await this.findGroup(request, id);

    return readErrorWindowStats({
      context: this.telemetry,
      projectId: group.projectId,
      fingerprint: group.fingerprint,
      from: query.from,
      to: query.to,
    });
  }

  @Get(":id/series")
  @ApiOperation({
    summary: "Get error time series",
    description: "Returns bucketed event counts over time for one error group.",
  })
  @ApiResult(countSeriesSchema)
  async series(
    @Param("id") id: string,
    @Query({ schema: errorSeriesQueryDto }) query: ErrorSeriesQuery,
    @Req() request: AuthenticatedRequest,
  ) {
    const group = await this.findGroup(request, id);

    return readErrorSeries({
      context: this.telemetry,
      projectId: group.projectId,
      fingerprint: group.fingerprint,
      from: query.from,
      to: query.to,
      buckets: query.buckets,
    });
  }

  @Get(":id")
  @ApiOperation({
    summary: "Get an error",
    description: "Returns one error group with its summary facts and linked external issue.",
  })
  @ApiResult(errorGroupDetailResponse)
  async findOne(@Param("id") id: string, @Req() request: AuthenticatedRequest) {
    const group = await this.findGroup(request, id);

    const [facts, issue] = await Promise.all([
      readErrorFacts({
        context: this.telemetry,
        projectId: group.projectId,
        fingerprint: group.fingerprint,
      }),
      this.issues.findByGroup(group.id),
    ]);

    const detail: ErrorGroupDetail = { ...group, ...facts, issue };
    return detail;
  }

  @Access("write")
  @Post(":id/issue")
  @ApiOperation({
    summary: "Create a linked issue",
    description:
      "Creates an issue in a connected tracker integration and links it to the error group.",
  })
  @ApiResult(errorGroupIssueResponse, 201)
  async createIssue(
    @Param("id") id: string,
    @Body({ schema: errorIssueCreateDto }) input: ErrorIssueCreate,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.issues.create({
      actor: getActor(request),
      group: await this.findGroup(request, id),
      input,
    });
  }

  @Access("write")
  @Delete(":id/issue")
  @ApiOperation({
    summary: "Unlink an issue",
    description:
      "Removes the external issue link from an error group without deleting the remote issue.",
  })
  @ApiResult(z.object({ id: z.string() }))
  async removeIssue(@Param("id") id: string, @Req() request: AuthenticatedRequest) {
    return this.issues.remove((await this.findGroup(request, id)).id);
  }

  @Patch("status")
  @ApiOperation({
    summary: "Update error status",
    description:
      "Updates the triage status (unresolved, resolved, ignored) for one or more error groups.",
  })
  @ApiResult(z.array(errorGroupTriageSchema))
  async updateStatus(
    @Body({ schema: errorStatusUpdateDto }) input: ErrorStatusUpdate,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.groups.setStatus({
      projectIds: await this.scope.projectIds(request),
      ids: input.ids,
      status: input.status,
    });
  }
}
