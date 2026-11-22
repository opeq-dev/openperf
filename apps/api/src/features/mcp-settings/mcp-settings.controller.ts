import { Body, Controller, Get, Patch, Req } from "@nestjs/common";
import { z } from "zod";

import {
  Access,
  Actor,
  type AuthenticatedRequest,
  getSessionUser,
  type UserActor,
} from "../../common/auth";
import { ApiErrors, ApiResult } from "../../common/http";
import { type McpSettingsUpdate, mcpSettingsUpdateDto } from "./dto";
import { McpSettingsService } from "./mcp-settings.service";
import { mcpOrganizationSettingsResponse, mcpSettingsResponse } from "./response";

@ApiErrors()
@Access("read")
@Controller("api/v1/mcp-settings")
export class McpSettingsController {
  constructor(private readonly settings: McpSettingsService) {}

  @Get()
  @ApiResult(mcpSettingsResponse)
  async find(@Actor() actor: UserActor) {
    return this.settings.find(actor.organizationId);
  }

  @Access("authenticated")
  @Get("organizations")
  @ApiResult(z.array(mcpOrganizationSettingsResponse))
  async findOrganizations(@Req() request: AuthenticatedRequest) {
    return this.settings.findOrganizations(getSessionUser(request).id);
  }

  @Access("write")
  @Patch()
  @ApiResult(mcpSettingsResponse)
  async update(
    @Body({ schema: mcpSettingsUpdateDto }) input: McpSettingsUpdate,
    @Actor() actor: UserActor,
  ) {
    return this.settings.update({ organizationId: actor.organizationId, ...input });
  }
}
