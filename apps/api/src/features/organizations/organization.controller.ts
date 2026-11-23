import { Controller, Delete, Get, Param, Put, Req, Res } from "@nestjs/common";
import { ApiBody, ApiConsumes, ApiExcludeEndpoint, ApiOperation, ApiTags } from "@nestjs/swagger";
import type { FastifyReply } from "fastify";
import { z } from "zod";

import {
  Access,
  Actor,
  type AuthenticatedRequest,
  Public,
  type UserActor,
} from "../../common/auth";
import { ApiErrors, ApiResult } from "../../common/http";
import { readUploadedImage, sendImage } from "../../common/images";
import { idParamDto } from "../../common/schema";
import { OrganizationService } from "./organization.service";
import { organizationLogoResponse } from "./response";

@ApiErrors()
@ApiTags("Organizations")
@Controller("api/v1/organizations")
export class OrganizationController {
  constructor(private readonly organizations: OrganizationService) {}

  @Access("write")
  @Put("logo")
  @ApiOperation({
    summary: "Upload organization logo",
    description:
      "Uploads and replaces the active organization's logo image as `multipart/form-data`.",
  })
  @ApiConsumes("multipart/form-data")
  @ApiBody({
    schema: {
      type: "object",
      properties: { file: { type: "string", format: "binary" } },
      required: ["file"],
    },
  })
  @ApiResult(organizationLogoResponse)
  async uploadLogo(@Req() request: AuthenticatedRequest, @Actor() actor: UserActor) {
    return this.organizations.uploadLogo({
      organizationId: actor.organizationId,
      readImage: () => readUploadedImage(request),
    });
  }

  @Access("write")
  @Delete("logo")
  @ApiOperation({
    summary: "Remove organization logo",
    description: "Deletes the active organization's custom logo image.",
  })
  @ApiResult(organizationLogoResponse)
  async removeLogo(@Actor() actor: UserActor) {
    return this.organizations.removeLogo({ organizationId: actor.organizationId });
  }

  @Public(true)
  @Get(":organizationId/logo/:version")
  @ApiExcludeEndpoint()
  async readLogo(
    @Param("organizationId", { schema: idParamDto }) organizationId: string,
    @Param("version", { schema: z.uuid() }) version: string,
    @Res() reply: FastifyReply,
  ) {
    return sendImage(reply, await this.organizations.readLogo({ organizationId, version }));
  }
}
