import { Controller, Get, Param, Req } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";

import { Access, type AuthenticatedRequest, getActor } from "../../common/auth";
import { ApiErrors, ApiResult } from "../../common/http";
import { ErrorGroupService } from "../errors";
import { RequestScope } from "../organizations";
import { errorSuspectCommitResponse } from "./response";
import { SuspectCommitService } from "./suspect-commit.service";

@ApiErrors()
@ApiTags("Errors")
@Access("read")
@Controller("api/v1/errors")
export class ErrorCommitController {
  constructor(
    private readonly suspects: SuspectCommitService,
    private readonly groups: ErrorGroupService,
    private readonly scope: RequestScope,
  ) {}

  @Get(":id/suspect-commit")
  @ApiOperation({
    summary: "Get suspect commit",
    description:
      "Returns the commit most likely to have introduced an error group based on release commits and code mappings.",
  })
  @ApiResult(errorSuspectCommitResponse)
  async findSuspectCommit(@Param("id") id: string, @Req() request: AuthenticatedRequest) {
    const group = await this.groups.requireOne({
      projectIds: await this.scope.projectIds(request),
      id,
    });

    return {
      suspect: await this.suspects.find({
        organizationId: getActor(request).organizationId,
        group,
      }),
    };
  }
}
