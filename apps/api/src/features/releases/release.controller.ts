import { Body, Controller, Delete, Get, Param, Post, Put, Query, Req } from "@nestjs/common";
import { ApiConflictResponse } from "@nestjs/swagger";
import { z } from "zod";

import {
  Access,
  Actor,
  AllowApiToken,
  type AuthenticatedRequest,
  getActor,
  type RequestActor,
} from "../../common/auth";
import { ApiErrors, ApiResult, errorResponse } from "../../common/http";
import {
  idParamDto,
  offsetPage,
  type ProjectScopeQuery,
  projectScopeQueryDto,
  releaseVersionDto,
} from "../../common/schema";
import { RequestScope } from "../organizations";
import { DeployService } from "./deploy.service";
import {
  type DeployCreate,
  deployCreateDto,
  type ReleaseLookupQuery,
  releaseLookupQueryDto,
  type ReleaseProjectUpsert,
  releaseProjectUpsertDto,
  type ReleasesQuery,
  releasesQueryDto,
} from "./dto";
import { ReleaseOverviewService } from "./release-overview.service";
import { ReleaseService } from "./release.service";
import {
  deployResponse,
  releaseDetailResponse,
  releaseReferenceResponse,
  releaseResponse,
} from "./response";

@ApiErrors()
@Access("read")
@AllowApiToken(true)
@Controller("api/v1/releases")
export class ReleaseController {
  constructor(
    private readonly releases: ReleaseService,
    private readonly overview: ReleaseOverviewService,
    private readonly deploys: DeployService,
    private readonly scope: RequestScope,
  ) {}

  @Get()
  @ApiResult(offsetPage(releaseResponse))
  async findAll(
    @Query({ schema: releasesQueryDto }) query: ReleasesQuery,
    @Req() request: AuthenticatedRequest,
  ) {
    await this.scope.projectIds(request, query.projectIds);
    return this.overview.list({ organizationId: getActor(request).organizationId, query });
  }

  @Get("versions")
  @ApiResult(z.array(z.string()))
  async findVersions(
    @Query({ schema: projectScopeQueryDto }) query: ProjectScopeQuery,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.releases.findVersions({
      organizationId: getActor(request).organizationId,
      projectIds: await this.scope.projectIds(request, query.projectIds),
    });
  }

  @Get("lookup")
  @ApiResult(releaseReferenceResponse)
  async lookup(
    @Query({ schema: releaseLookupQueryDto }) query: ReleaseLookupQuery,
    @Req() request: AuthenticatedRequest,
  ) {
    await this.scope.projectIds(request, [query.projectId]);
    return this.releases.lookUp({ organizationId: getActor(request).organizationId, ...query });
  }

  @Access("write")
  @Put("by-version/:version/projects/:projectId")
  @ApiResult(releaseDetailResponse)
  @ApiConflictResponse({
    standardSchema: errorResponse,
    description: "Resource already exists",
  })
  async upsertProject(
    @Param("version", { schema: releaseVersionDto }) version: string,
    @Param("projectId", { schema: idParamDto }) projectId: string,
    @Body({ schema: releaseProjectUpsertDto }) input: ReleaseProjectUpsert,
    @Req() request: AuthenticatedRequest,
  ) {
    await this.scope.projectIds(request, [projectId]);

    return this.overview.describeOne(
      await this.releases.upsertProject({
        ...getActor(request),
        version,
        projectId,
        input,
      }),
    );
  }

  @Get(":id")
  @ApiResult(releaseDetailResponse)
  async findOne(
    @Param("id", { schema: idParamDto }) id: string,
    @Actor({ apiToken: true }) actor: RequestActor,
  ) {
    return this.overview.findOne({ ...actor, id });
  }

  @Access("write")
  @Delete(":id")
  @ApiResult(z.object({ id: z.string() }))
  async remove(
    @Param("id", { schema: idParamDto }) id: string,
    @Actor({ apiToken: true }) actor: RequestActor,
  ) {
    return this.releases.remove({ ...actor, id });
  }

  @Get(":id/deploys")
  @ApiResult(z.array(deployResponse))
  async findDeploys(
    @Param("id", { schema: idParamDto }) id: string,
    @Actor({ apiToken: true }) actor: RequestActor,
  ) {
    return this.deploys.listForRelease({ ...actor, id });
  }

  @Access("write")
  @Post(":id/deploys")
  @ApiResult(z.array(deployResponse), 201)
  async createDeploys(
    @Param("id", { schema: idParamDto }) id: string,
    @Body({ schema: deployCreateDto }) input: DeployCreate,
    @Actor({ apiToken: true }) actor: RequestActor,
  ) {
    return this.deploys.create({ ...actor, id, input });
  }
}
