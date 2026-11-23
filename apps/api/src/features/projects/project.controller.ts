import { Body, Controller, Delete, Get, Param, Patch, Post } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { z } from "zod";

import { Access, Actor, AllowApiToken, type RequestActor, type UserActor } from "../../common/auth";
import { ApiErrors, ApiResult } from "../../common/http";
import { type ProjectCreate, projectCreateDto, type ProjectUpdate, projectUpdateDto } from "./dto";
import { ProjectService } from "./project.service";
import { type ProjectSummary, projectSummaryResponse } from "./response";

@ApiErrors()
@ApiTags("Projects")
@Access("read")
@AllowApiToken(true)
@Controller("api/v1/projects")
export class ProjectController {
  constructor(private readonly projects: ProjectService) {}

  @Get()
  @ApiOperation({
    summary: "List projects",
    description: "Returns every project of the organization the token belongs to.",
  })
  @ApiResult(z.array(projectSummaryResponse))
  async findAll(@Actor({ apiToken: true }) actor: RequestActor): Promise<ProjectSummary[]> {
    return this.projects.findAll(actor.organizationId);
  }

  @Access("write")
  @Post()
  @ApiOperation({
    summary: "Create a project",
    description:
      "Creates a project and returns it with its DSN. The type can't be changed later. Needs a token that can write.",
  })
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
  @ApiOperation({
    summary: "Create demo projects",
    description:
      "Creates one sample project per demo service, pre-populated with synthetic errors, traces and logs.",
  })
  @ApiResult(z.array(projectSummaryResponse), 201)
  async createDemo(@Actor() actor: UserActor): Promise<ProjectSummary[]> {
    return this.projects.createDemo(actor);
  }

  @Access("write")
  @Patch(":id")
  @ApiOperation({
    summary: "Update a project",
    description:
      "Changes the name, framework, color, allowed origins or inbound filters of a project. Send only the fields to change. Needs a token that can write.",
  })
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
  @ApiOperation({
    summary: "Delete a project",
    description:
      "Deletes a project. Its DSN stops accepting telemetry right away. Needs a token that can write.",
  })
  @ApiResult(z.object({ id: z.string() }))
  async remove(@Param("id") id: string, @Actor({ apiToken: true }) actor: RequestActor) {
    return this.projects.remove({ projectId: id, organizationId: actor.organizationId });
  }
}
