import { Body, Controller, Get, Patch, Req } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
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
@ApiTags("MCP settings")
@Access("read")
@Controller("api/v1/mcp-settings")
export class McpSettingsController {
  constructor(private readonly settings: McpSettingsService) {}

  @Get()
  @ApiOperation({
    summary: "Get MCP settings",
    description:
      "Returns the Model Context Protocol (MCP) access settings for the active organization.",
  })
  @ApiResult(mcpSettingsResponse)
  async find(@Actor() actor: UserActor) {
    return this.settings.find(actor.organizationId);
  }

  @Access("authenticated")
  @Get("organizations")
  @ApiOperation({
    summary: "List MCP organizations",
    description: "Returns MCP settings across all organizations the signed-in user belongs to.",
  })
  @ApiResult(z.array(mcpOrganizationSettingsResponse))
  async findOrganizations(@Req() request: AuthenticatedRequest) {
    return this.settings.findOrganizations(getSessionUser(request).id);
  }

  @Access("write")
  @Patch()
  @ApiOperation({
    summary: "Update MCP settings",
    description: "Updates the MCP access settings for the active organization.",
  })
  @ApiResult(mcpSettingsResponse)
  async update(
    @Body({ schema: mcpSettingsUpdateDto }) input: McpSettingsUpdate,
    @Actor() actor: UserActor,
  ) {
    return this.settings.update({ organizationId: actor.organizationId, ...input });
  }
}
