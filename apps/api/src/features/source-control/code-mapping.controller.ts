import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { z } from "zod";

import { Access, Actor, type AuthenticatedRequest, type UserActor } from "../../common/auth";
import { ApiErrors, ApiResult } from "../../common/http";
import { type ProjectScopeQuery, projectScopeQueryDto } from "../../common/schema";
import { RequestScope } from "../organizations";
import { CodeMappingService } from "./code-mapping.service";
import {
  type CodeMappingCreate,
  codeMappingCreateDto,
  type CodeMappingUpdate,
  codeMappingUpdateDto,
} from "./dto";
import { codeMappingResponse } from "./response";

@ApiErrors()
@ApiTags("Code mappings")
@Access("read")
@Controller("api/v1/code-mappings")
export class CodeMappingController {
  constructor(
    private readonly mappings: CodeMappingService,
    private readonly scope: RequestScope,
  ) {}

  @Get()
  @ApiOperation({
    summary: "List code mappings",
    description: "Returns stack-trace-to-repository code mappings for the selected projects.",
  })
  @ApiResult(z.array(codeMappingResponse))
  async findAll(
    @Query({ schema: projectScopeQueryDto }) query: ProjectScopeQuery,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.mappings.list(await this.scope.projectIds(request, query.projectIds));
  }

  @Access("write")
  @Post()
  @ApiOperation({
    summary: "Create a code mapping",
    description:
      "Maps a project's stack-trace path prefix to a source-control repository and directory.",
  })
  @ApiResult(codeMappingResponse, 201)
  async create(
    @Body({ schema: codeMappingCreateDto }) input: CodeMappingCreate,
    @Req() request: AuthenticatedRequest,
    @Actor() actor: UserActor,
  ) {
    await this.scope.projectIds(request, [input.projectId]);
    return this.mappings.create({ ...actor, input });
  }

  @Access("write")
  @Patch(":id")
  @ApiOperation({
    summary: "Update a code mapping",
    description: "Updates an existing code mapping. Send only the fields to change.",
  })
  @ApiResult(codeMappingResponse)
  async update(
    @Param("id") id: string,
    @Body({ schema: codeMappingUpdateDto }) input: CodeMappingUpdate,
    @Actor() actor: UserActor,
  ) {
    return this.mappings.update({ ...actor, id, input });
  }

  @Access("write")
  @Delete(":id")
  @ApiOperation({
    summary: "Delete a code mapping",
    description: "Deletes a code mapping.",
  })
  @ApiResult(z.object({ id: z.string() }))
  async remove(@Param("id") id: string, @Actor() actor: UserActor) {
    return this.mappings.remove({ ...actor, id });
  }
}
