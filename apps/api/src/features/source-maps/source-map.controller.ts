import { Controller, Param, Post, Query, Req } from "@nestjs/common";
import { ApiBody, ApiConsumes, ApiOperation, ApiTags } from "@nestjs/swagger";
import { SOURCE_MAP_UPLOAD_MAX_BYTES } from "@openperf/shared/source-maps";
import { z } from "zod";

import { Access, AllowApiToken, type AuthenticatedRequest } from "../../common/auth";
import { ApiErrors, ApiResult } from "../../common/http";
import { releaseVersionDto } from "../../common/schema";
import { RequestScope } from "../organizations";
import { type SourceMapUploadQuery, sourceMapUploadQueryDto } from "./dto";
import { readUploadedFiles } from "./libs";
import { sourceMapResponse } from "./response";
import { SourceMapService } from "./source-map.service";

@ApiErrors()
@ApiTags("Source maps")
@Access("write")
@AllowApiToken(true)
@Controller("api/v1/projects/:projectId/releases/:version/source-maps")
export class SourceMapController {
  constructor(
    private readonly sourceMaps: SourceMapService,
    private readonly scope: RequestScope,
  ) {}

  @Post()
  @ApiOperation({
    summary: "Upload source maps",
    description:
      "Uploads source map files for one release of a project as `multipart/form-data`. `urlPrefix` says where the built files are served from. The `openperf sourcemaps upload` command calls this endpoint. Needs a token that can write.",
  })
  @ApiConsumes("multipart/form-data")
  @ApiBody({
    schema: {
      type: "object",
      properties: { files: { type: "array", items: { type: "string", format: "binary" } } },
    },
  })
  @ApiResult(z.array(sourceMapResponse), 201)
  async upload(
    @Param("projectId") projectId: string,
    @Param("version", { schema: releaseVersionDto }) version: string,
    @Query({ schema: sourceMapUploadQueryDto }) query: SourceMapUploadQuery,
    @Req() request: AuthenticatedRequest,
  ) {
    await this.scope.projectIds(request, [projectId]);

    return this.sourceMaps.upload({
      projectId,
      version,
      urlPrefix: query.urlPrefix,
      files: readUploadedFiles(request, SOURCE_MAP_UPLOAD_MAX_BYTES),
    });
  }
}
