import { Body, Controller, Get, Put, Query, Req } from "@nestjs/common";
import { z } from "zod";

import {
  Access,
  Actor,
  AllowApiToken,
  type AuthenticatedRequest,
  type RequestActor,
} from "../../common/auth";
import { ApiErrors, ApiResult } from "../../common/http";
import { RequestScope } from "../organizations";
import {
  type EnvironmentListQuery,
  environmentListQueryDto,
  type EnvironmentsHiddenUpdate,
  environmentsHiddenUpdateDto,
} from "./dto";
import { EnvironmentService } from "./environment.service";
import { environmentListResponse } from "./response";

@ApiErrors()
@Access("read")
@Controller("api/v1/environments")
export class EnvironmentController {
  constructor(
    private readonly environments: EnvironmentService,
    private readonly scope: RequestScope,
  ) {}

  @Get()
  @ApiResult(environmentListResponse)
  async list(
    @Query({ schema: environmentListQueryDto }) query: EnvironmentListQuery,
    @Req() request: AuthenticatedRequest,
  ) {
    const projectIds = await this.scope.projectIds(request, query.projectIds);

    return this.environments.list({
      projectIds,
      from: query.from,
      to: query.to,
      organizationId: request.organizationId ?? "",
    });
  }

  @Access("write")
  @AllowApiToken(true)
  @Put("hidden")
  @ApiResult(z.object({ hidden: z.array(z.string()) }))
  async setHidden(
    @Body({ schema: environmentsHiddenUpdateDto }) input: EnvironmentsHiddenUpdate,
    @Actor({ apiToken: true }) actor: RequestActor,
  ) {
    return {
      hidden: await this.environments.setHidden({
        organizationId: actor.organizationId,
        values: input.values,
      }),
    };
  }
}
