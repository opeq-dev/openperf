import { Controller, Delete, Get, Param, Put, Req, Res } from "@nestjs/common";
import { ApiBody, ApiConsumes, ApiExcludeEndpoint } from "@nestjs/swagger";
import type { FastifyReply } from "fastify";
import { z } from "zod";

import { Access, type AuthenticatedRequest, getSessionUser, Public } from "../../common/auth";
import { ApiErrors, ApiResult } from "../../common/http";
import { readUploadedImage, sendImage } from "../../common/images";
import { idParamDto } from "../../common/schema";
import { userAvatarResponse } from "./response";
import { UserService } from "./user.service";

@ApiErrors()
@Access("authenticated")
@Controller("api/v1/users")
export class UserController {
  constructor(private readonly users: UserService) {}

  @Put("me/avatar")
  @ApiConsumes("multipart/form-data")
  @ApiBody({
    schema: {
      type: "object",
      properties: { file: { type: "string", format: "binary" } },
      required: ["file"],
    },
  })
  @ApiResult(userAvatarResponse)
  async uploadAvatar(@Req() request: AuthenticatedRequest) {
    return this.users.uploadAvatar({
      userId: getSessionUser(request).id,
      readImage: () => readUploadedImage(request),
    });
  }

  @Delete("me/avatar")
  @ApiResult(userAvatarResponse)
  async removeAvatar(@Req() request: AuthenticatedRequest) {
    return this.users.removeAvatar(getSessionUser(request).id);
  }

  @Public(true)
  @Get(":userId/avatar/:version")
  @ApiExcludeEndpoint()
  async readAvatar(
    @Param("userId", { schema: idParamDto }) userId: string,
    @Param("version", { schema: z.uuid() }) version: string,
    @Res() reply: FastifyReply,
  ) {
    return sendImage(reply, await this.users.readAvatar({ userId, version }));
  }
}
