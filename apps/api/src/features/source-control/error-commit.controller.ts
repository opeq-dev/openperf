import { Controller, Get, Param, Req } from "@nestjs/common";

import { Access, type AuthenticatedRequest, getActor } from "../../common/auth";
import { ApiErrors, ApiResult } from "../../common/http";
import { ErrorGroupService } from "../errors";
import { RequestScope } from "../organizations";
import { errorSuspectCommitResponse } from "./response";
import { SuspectCommitService } from "./suspect-commit.service";

@ApiErrors()
@Access("read")
@Controller("api/v1/errors")
export class ErrorCommitController {
  constructor(
    private readonly suspects: SuspectCommitService,
    private readonly groups: ErrorGroupService,
    private readonly scope: RequestScope,
  ) {}

  @Get(":id/suspect-commit")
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
