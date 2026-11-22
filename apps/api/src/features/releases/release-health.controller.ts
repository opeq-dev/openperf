import { Controller, Get, Param, Query } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { errorGroupSchema } from "@openperf/server/errors";
import { releaseHealthSchema, releaseSeriesSchema } from "@openperf/server/releases";

import { Access, Actor, AllowApiToken, type RequestActor } from "../../common/auth";
import { ApiErrors, ApiResult } from "../../common/http";
import { idParamDto, offsetPage } from "../../common/schema";
import {
  type ReleaseHealthQuery,
  releaseHealthQueryDto,
  type ReleaseIssuesQuery,
  releaseIssuesQueryDto,
  type ReleaseSeriesQuery,
  releaseSeriesQueryDto,
} from "./dto";
import { ReleaseHealthService } from "./release-health.service";

@ApiErrors()
@Access("read")
@AllowApiToken(true)
@ApiTags("Release")
@Controller("api/v1/releases")
export class ReleaseHealthController {
  constructor(private readonly health: ReleaseHealthService) {}

  @Get(":id/health")
  @ApiOperation({ operationId: "releaseFindHealth" })
  @ApiResult(releaseHealthSchema)
  async findHealth(
    @Param("id") id: string,
    @Query({ schema: releaseHealthQueryDto }) query: ReleaseHealthQuery,
    @Actor({ apiToken: true }) actor: RequestActor,
  ) {
    return this.health.getHealth({
      ...actor,
      id: idParamDto.parse(id),
      environment: query.environment,
    });
  }

  @Get(":id/series")
  @ApiOperation({ operationId: "releaseSeries" })
  @ApiResult(releaseSeriesSchema)
  async series(
    @Param("id") id: string,
    @Query({ schema: releaseSeriesQueryDto }) query: ReleaseSeriesQuery,
    @Actor({ apiToken: true }) actor: RequestActor,
  ) {
    return this.health.getSeries({ ...actor, id: idParamDto.parse(id), ...query });
  }

  @Get(":id/issues")
  @ApiOperation({ operationId: "releaseFindIssues" })
  @ApiResult(offsetPage(errorGroupSchema))
  async findIssues(
    @Param("id") id: string,
    @Query({ schema: releaseIssuesQueryDto }) query: ReleaseIssuesQuery,
    @Actor({ apiToken: true }) actor: RequestActor,
  ) {
    return this.health.listIssues({ ...actor, id: idParamDto.parse(id), ...query });
  }
}
