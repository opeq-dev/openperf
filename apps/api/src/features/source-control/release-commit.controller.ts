import { Controller, Get, Param, Query, Req } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";

import { Access, type AuthenticatedRequest, getActor } from "../../common/auth";
import { ApiErrors, ApiResult } from "../../common/http";
import { RequestScope } from "../organizations";
import { type ReleaseCommitsQuery, releaseCommitsQueryDto } from "./dto";
import { ReleaseCommitService } from "./release-commit.service";
import { releaseCommitsResponse } from "./response";

@ApiErrors()
@ApiTags("Releases")
@Access("read")
@Controller("api/v1/releases")
export class ReleaseCommitController {
  constructor(
    private readonly commits: ReleaseCommitService,
    private readonly scope: RequestScope,
  ) {}

  @Get(":id/commits")
  @ApiOperation({
    summary: "List release commits",
    description: "Returns the commits included in a release for a project.",
  })
  @ApiResult(releaseCommitsResponse)
  async findCommits(
    @Param("id") id: string,
    @Query({ schema: releaseCommitsQueryDto }) query: ReleaseCommitsQuery,
    @Req() request: AuthenticatedRequest,
  ) {
    await this.scope.projectIds(request, [query.projectId]);
    return this.commits.list({ ...getActor(request), releaseId: id, projectId: query.projectId });
  }
}
