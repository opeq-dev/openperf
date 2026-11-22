import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req } from "@nestjs/common";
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
@Access("read")
@Controller("api/v1/code-mappings")
export class CodeMappingController {
  constructor(
    private readonly mappings: CodeMappingService,
    private readonly scope: RequestScope,
  ) {}

  @Get()
  @ApiResult(z.array(codeMappingResponse))
  async findAll(
    @Query({ schema: projectScopeQueryDto }) query: ProjectScopeQuery,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.mappings.list(await this.scope.projectIds(request, query.projectIds));
  }

  @Access("write")
  @Post()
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
  @ApiResult(z.object({ id: z.string() }))
  async remove(@Param("id") id: string, @Actor() actor: UserActor) {
    return this.mappings.remove({ ...actor, id });
  }
}
