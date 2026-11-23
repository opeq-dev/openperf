import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from "@nestjs/common";
import { RouteConfig } from "@nestjs/platform-fastify";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { z } from "zod";

import { Access, Actor, type UserActor } from "../../common/auth";
import { ApiErrors, ApiResult } from "../../common/http";
import { cursorPage } from "../../common/schema";
import {
  type WebhookCreate,
  webhookCreateDto,
  type WebhookDeliveriesQuery,
  webhookDeliveriesQueryDto,
  type WebhookUpdate,
  webhookUpdateDto,
} from "./dto";
import {
  webhookDeliveryResponse,
  webhookDetailResponse,
  webhookResponse,
  webhookTestQueuedResponse,
} from "./response";
import { WebhookService } from "./webhook.service";

@ApiErrors()
@ApiTags("Webhooks")
@Access("owner")
@Controller("api/v1/webhooks")
export class WebhookController {
  constructor(private readonly webhooks: WebhookService) {}

  @Get()
  @ApiOperation({
    summary: "List webhooks",
    description:
      "Returns all outbound webhooks configured for the organization. Requires owner access.",
  })
  @ApiResult(z.array(webhookResponse))
  async findAll(@Actor() actor: UserActor) {
    return this.webhooks.findAll(actor);
  }

  @Get(":id")
  @ApiOperation({
    summary: "Get a webhook",
    description:
      "Returns one outbound webhook with its signing configuration and recent delivery status.",
  })
  @ApiResult(webhookDetailResponse)
  async findOne(@Param("id") id: string, @Actor() actor: UserActor) {
    return this.webhooks.findOne({ ...actor, id });
  }

  @Post()
  @ApiOperation({
    summary: "Create a webhook",
    description:
      "Creates an outbound webhook endpoint for organization events. Requires owner access.",
  })
  @ApiResult(webhookResponse, 201)
  async create(
    @Body({ schema: webhookCreateDto }) input: WebhookCreate,
    @Actor() actor: UserActor,
  ) {
    return this.webhooks.create({ ...actor, input });
  }

  @Patch(":id")
  @ApiOperation({
    summary: "Update a webhook",
    description: "Updates an outbound webhook. Send only the fields to change.",
  })
  @ApiResult(webhookResponse)
  async update(
    @Param("id") id: string,
    @Body({ schema: webhookUpdateDto }) input: WebhookUpdate,
    @Actor() actor: UserActor,
  ) {
    return this.webhooks.update({ ...actor, id, input });
  }

  @Delete(":id")
  @ApiOperation({
    summary: "Delete a webhook",
    description: "Deletes an outbound webhook and stops future deliveries to it.",
  })
  @ApiResult(z.object({ id: z.string() }))
  async remove(@Param("id") id: string, @Actor() actor: UserActor) {
    return this.webhooks.remove({ ...actor, id });
  }

  @Post(":id/test")
  @HttpCode(202)
  @RouteConfig({ rateLimit: { max: 5, timeWindow: 60_000, groupId: "webhook-test" } })
  @ApiOperation({
    summary: "Send a test webhook",
    description: "Queues a test event delivery to the webhook URL.",
  })
  @ApiResult(webhookTestQueuedResponse)
  async sendTest(@Param("id") id: string, @Actor() actor: UserActor) {
    return this.webhooks.sendTest({ ...actor, id });
  }

  @Get(":id/deliveries")
  @ApiOperation({
    summary: "List webhook deliveries",
    description: "Returns a cursor-paginated history of delivery attempts for a webhook.",
  })
  @ApiResult(cursorPage(webhookDeliveryResponse))
  async findDeliveries(
    @Param("id") id: string,
    @Query({ schema: webhookDeliveriesQueryDto }) query: WebhookDeliveriesQuery,
    @Actor() actor: UserActor,
  ) {
    return this.webhooks.listDeliveries({ ...actor, id, query });
  }
}
