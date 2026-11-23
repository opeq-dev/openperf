import { Body, Controller, Delete, Get, Param, Post, Put, Query, Req } from "@nestjs/common";
import { ApiConflictResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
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
@ApiTags("Releases")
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
  @ApiOperation({
    summary: "List releases",
    description:
      "Returns a page of releases, newest first, with the health of each. Narrow the list by project, version, environment and time range.",
  })
  @ApiResult(offsetPage(releaseResponse))
  async findAll(
    @Query({ schema: releasesQueryDto }) query: ReleasesQuery,
    @Req() request: AuthenticatedRequest,
  ) {
    await this.scope.projectIds(request, query.projectIds);
    return this.overview.list({ organizationId: getActor(request).organizationId, query });
  }

  @Get("versions")
  @ApiOperation({
    summary: "List release versions",
    description: "Returns the version strings of the releases of the given projects.",
  })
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
  @ApiOperation({
    summary: "Find a release by version",
    description: "Returns the release that a version string names in one project.",
  })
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
  @ApiOperation({
    summary: "Create a release",
    description:
      "Creates the release named by `version` if it doesn't exist yet and adds the project to it. `ref` is the commit the release was built from. The `openperf releases create` command calls this endpoint. Needs a token that can write.",
  })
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
  @ApiOperation({
    summary: "Get a release",
    description: "Returns one release with its projects.",
  })
  @ApiResult(releaseDetailResponse)
  async findOne(
    @Param("id", { schema: idParamDto }) id: string,
    @Actor({ apiToken: true }) actor: RequestActor,
  ) {
    return this.overview.findOne({ ...actor, id });
  }

  @Access("write")
  @Delete(":id")
  @ApiOperation({
    summary: "Delete a release",
    description: "Deletes a release. Needs a token that can write.",
  })
  @ApiResult(z.object({ id: z.string() }))
  async remove(
    @Param("id", { schema: idParamDto }) id: string,
    @Actor({ apiToken: true }) actor: RequestActor,
  ) {
    return this.releases.remove({ ...actor, id });
  }

  @Get(":id/deploys")
  @ApiOperation({
    summary: "List deploys",
    description: "Returns the deploys recorded for a release.",
  })
  @ApiResult(z.array(deployResponse))
  async findDeploys(
    @Param("id", { schema: idParamDto }) id: string,
    @Actor({ apiToken: true }) actor: RequestActor,
  ) {
    return this.deploys.listForRelease({ ...actor, id });
  }

  @Access("write")
  @Post(":id/deploys")
  @ApiOperation({
    summary: "Record a deploy",
    description:
      "Records that a release went out to an environment, for all of its projects or for the ones in `projectIds`. Needs a token that can write.",
  })
  @ApiResult(z.array(deployResponse), 201)
  async createDeploys(
    @Param("id", { schema: idParamDto }) id: string,
    @Body({ schema: deployCreateDto }) input: DeployCreate,
    @Actor({ apiToken: true }) actor: RequestActor,
  ) {
    return this.deploys.create({ ...actor, id, input });
  }
}
