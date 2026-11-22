import { Body, Controller, Delete, Get, Param, Patch, Post } from "@nestjs/common";
import { z } from "zod";

import { Access, Actor, AllowApiToken, type RequestActor, type UserActor } from "../../common/auth";
import { ApiErrors, ApiResult } from "../../common/http";
import { type ProjectCreate, projectCreateDto, type ProjectUpdate, projectUpdateDto } from "./dto";
import { ProjectService } from "./project.service";
import { type ProjectSummary, projectSummaryResponse } from "./response";

@ApiErrors()
@Access("read")
@AllowApiToken(true)
@Controller("api/v1/projects")
export class ProjectController {
  constructor(private readonly projects: ProjectService) {}

  @Get()
  @ApiResult(z.array(projectSummaryResponse))
  async findAll(@Actor({ apiToken: true }) actor: RequestActor): Promise<ProjectSummary[]> {
    return this.projects.findAll(actor.organizationId);
  }

  @Access("write")
  @Post()
  @ApiResult(projectSummaryResponse, 201)
  async create(
    @Body({ schema: projectCreateDto }) input: ProjectCreate,
    @Actor({ apiToken: true }) actor: RequestActor,
  ): Promise<ProjectSummary> {
    return this.projects.create({ ...input, organizationId: actor.organizationId });
  }

  @Access("write")
  @AllowApiToken(false)
  @Post("demo")
  @ApiResult(z.array(projectSummaryResponse), 201)
  async createDemo(@Actor() actor: UserActor): Promise<ProjectSummary[]> {
    return this.projects.createDemo(actor);
  }

  @Access("write")
  @Patch(":id")
  @ApiResult(projectSummaryResponse)
  async update(
    @Param("id") id: string,
    @Body({ schema: projectUpdateDto }) input: ProjectUpdate,
    @Actor({ apiToken: true }) actor: RequestActor,
  ): Promise<ProjectSummary> {
    return this.projects.update({
      ...input,
      projectId: id,
      organizationId: actor.organizationId,
    });
  }

  @Access("write")
  @Delete(":id")
  @ApiResult(z.object({ id: z.string() }))
  async remove(@Param("id") id: string, @Actor({ apiToken: true }) actor: RequestActor) {
    return this.projects.remove({ projectId: id, organizationId: actor.organizationId });
  }
}
