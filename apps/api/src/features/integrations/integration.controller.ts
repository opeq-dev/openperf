import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
} from "@nestjs/common";
import { ApiExcludeEndpoint, ApiOperation, ApiTags } from "@nestjs/swagger";
import type { InboundHeaders } from "@openperf/server/integrations";
import type { IntegrationProvider } from "@openperf/server/postgres";
import type { FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod";

import {
  Access,
  Actor,
  type AuthenticatedRequest,
  getSessionUser,
  Public,
  type UserActor,
} from "../../common/auth";
import { ApiErrors, ApiResult } from "../../common/http";
import {
  type ConnectCallbackQuery,
  connectCallbackQueryDto,
  integrationProviderSchema,
  type IntegrationSettingsUpdate,
  integrationSettingsUpdateDto,
} from "./dto";
import { IntegrationCodeService } from "./integration-code.service";
import { IntegrationInboundService } from "./integration-inbound.service";
import { IntegrationIssueService } from "./integration-issue.service";
import { IntegrationService } from "./integration.service";
import {
  integrationConnectResponse,
  integrationProviderInfoResponse,
  integrationSettingsResponse,
  integrationSummaryResponse,
  integrationTestResultResponse,
  issueTeamResponse,
  repositorySummaryResponse,
} from "./response";

@ApiErrors()
@ApiTags("Integrations")
@Access("read")
@Controller("api/v1/integrations")
export class IntegrationController {
  constructor(
    private readonly integrations: IntegrationService,
    private readonly inbound: IntegrationInboundService,
    private readonly issues: IntegrationIssueService,
    private readonly code: IntegrationCodeService,
  ) {}

  @Get()
  @ApiOperation({
    summary: "List integrations",
    description: "Returns all integrations connected to the active organization.",
  })
  @ApiResult(z.array(integrationSummaryResponse))
  async findAll(@Actor() actor: UserActor) {
    return this.integrations.findAll(actor);
  }

  @Get("providers")
  @ApiOperation({
    summary: "List integration providers",
    description:
      "Returns the integration providers available on this instance and whether each is configured.",
  })
  @ApiResult(z.array(integrationProviderInfoResponse))
  providers() {
    return this.integrations.getProviders();
  }

  @Access("write")
  @Post(":provider/connect")
  @ApiOperation({
    summary: "Start integration connection",
    description:
      "Starts the OAuth or app installation flow for a provider and returns the redirect URL.",
  })
  @ApiResult(integrationConnectResponse, 201)
  async connect(
    @Param("provider", { schema: integrationProviderSchema }) provider: IntegrationProvider,
    @Actor() actor: UserActor,
  ) {
    return this.integrations.connect({ ...actor, provider });
  }

  @Access("authenticated")
  @Get(":provider/callback")
  @ApiExcludeEndpoint()
  async completeConnect(
    @Param("provider", { schema: integrationProviderSchema }) provider: IntegrationProvider,
    @Query({ schema: connectCallbackQueryDto }) query: ConnectCallbackQuery,
    @Req() request: AuthenticatedRequest,
    @Res() reply: FastifyReply,
  ) {
    return reply.redirect(
      await this.integrations.completeConnect({
        provider,
        userId: getSessionUser(request).id,
        activeOrganizationId: request.organizationId ?? "",
        query,
      }),
      302,
    );
  }

  @Public(true)
  @Post(":provider/webhook")
  @HttpCode(200)
  @ApiExcludeEndpoint()
  async receive(
    @Param("provider", { schema: integrationProviderSchema }) provider: IntegrationProvider,
    @Headers() headers: InboundHeaders,
    @Body() body: unknown,
    @Req() request: FastifyRequest,
  ) {
    return this.inbound.receive({ provider, headers, body, requestId: request.id });
  }

  @Get(":id/teams")
  @ApiOperation({
    summary: "List integration teams",
    description: "Returns the remote teams available in a connected issue-tracker integration.",
  })
  @ApiResult(z.array(issueTeamResponse))
  async teams(@Param("id") id: string, @Actor() actor: UserActor) {
    return this.issues.listTeams({ ...actor, id });
  }

  @Get(":id/repositories")
  @ApiOperation({
    summary: "List integration repositories",
    description: "Returns the repositories synced from a connected source-control integration.",
  })
  @ApiResult(z.array(repositorySummaryResponse))
  async repositories(@Param("id") id: string, @Actor() actor: UserActor) {
    return this.code.listRepositories({ ...actor, id });
  }

  @Access("write")
  @Post(":id/repositories/sync")
  @HttpCode(200)
  @ApiOperation({
    summary: "Sync integration repositories",
    description: "Fetches the latest repository list from a connected source-control integration.",
  })
  @ApiResult(z.array(repositorySummaryResponse))
  async syncRepositories(@Param("id") id: string, @Actor() actor: UserActor) {
    return this.code.syncRepositories({ ...actor, id });
  }

  @Access("write")
  @Patch(":id/settings")
  @ApiOperation({
    summary: "Update integration settings",
    description:
      "Updates the default settings for a connected integration, such as the default issue team.",
  })
  @ApiResult(integrationSettingsResponse)
  async updateSettings(
    @Param("id") id: string,
    @Body({ schema: integrationSettingsUpdateDto }) input: IntegrationSettingsUpdate,
    @Actor() actor: UserActor,
  ) {
    return this.issues.updateSettings({
      ...actor,
      id,
      defaultTeamId: input.defaultTeamId,
    });
  }

  @Access("write")
  @Delete(":id")
  @ApiOperation({
    summary: "Disconnect an integration",
    description: "Removes a connected integration from the organization.",
  })
  @ApiResult(z.object({ id: z.string() }))
  async remove(@Param("id") id: string, @Actor() actor: UserActor) {
    return this.integrations.remove({ ...actor, id });
  }

  @Access("write")
  @Post(":id/test")
  @HttpCode(200)
  @ApiOperation({
    summary: "Test an integration",
    description: "Verifies credentials and connectivity for a connected integration.",
  })
  @ApiResult(integrationTestResultResponse)
  async sendTest(@Param("id") id: string, @Actor() actor: UserActor) {
    return this.integrations.sendTest({ ...actor, id });
  }
}
