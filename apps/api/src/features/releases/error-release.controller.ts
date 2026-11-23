import { Controller, Get, Param, Req } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";

import { Access, type AuthenticatedRequest } from "../../common/auth";
import { ApiErrors, ApiResult } from "../../common/http";
import { ErrorGroupService } from "../errors";
import { RequestScope } from "../organizations";
import { ErrorReleaseService } from "./error-release.service";
import { errorReleasesResponse } from "./response";

@ApiErrors()
@ApiTags("Errors")
@Access("read")
@Controller("api/v1/errors")
export class ErrorReleaseController {
  constructor(
    private readonly errorReleases: ErrorReleaseService,
    private readonly groups: ErrorGroupService,
    private readonly scope: RequestScope,
  ) {}

  @Get(":id/releases")
  @ApiOperation({
    summary: "List error releases",
    description: "Returns the releases in which an error group was seen.",
  })
  @ApiResult(errorReleasesResponse)
  async findReleases(@Param("id") id: string, @Req() request: AuthenticatedRequest) {
    return this.errorReleases.findReleases(
      await this.groups.requireOne({ projectIds: await this.scope.projectIds(request), id }),
    );
  }
}
