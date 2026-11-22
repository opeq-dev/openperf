import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from "@nestjs/common";
import { RouteConfig } from "@nestjs/platform-fastify";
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
@Access("owner")
@Controller("api/v1/webhooks")
export class WebhookController {
  constructor(private readonly webhooks: WebhookService) {}

  @Get()
  @ApiResult(z.array(webhookResponse))
  async findAll(@Actor() actor: UserActor) {
    return this.webhooks.findAll(actor);
  }

  @Get(":id")
  @ApiResult(webhookDetailResponse)
  async findOne(@Param("id") id: string, @Actor() actor: UserActor) {
    return this.webhooks.findOne({ ...actor, id });
  }

  @Post()
  @ApiResult(webhookResponse, 201)
  async create(
    @Body({ schema: webhookCreateDto }) input: WebhookCreate,
    @Actor() actor: UserActor,
  ) {
    return this.webhooks.create({ ...actor, input });
  }

  @Patch(":id")
  @ApiResult(webhookResponse)
  async update(
    @Param("id") id: string,
    @Body({ schema: webhookUpdateDto }) input: WebhookUpdate,
    @Actor() actor: UserActor,
  ) {
    return this.webhooks.update({ ...actor, id, input });
  }

  @Delete(":id")
  @ApiResult(z.object({ id: z.string() }))
  async remove(@Param("id") id: string, @Actor() actor: UserActor) {
    return this.webhooks.remove({ ...actor, id });
  }

  @Post(":id/test")
  @HttpCode(202)
  @RouteConfig({ rateLimit: { max: 5, timeWindow: 60_000, groupId: "webhook-test" } })
  @ApiResult(webhookTestQueuedResponse)
  async sendTest(@Param("id") id: string, @Actor() actor: UserActor) {
    return this.webhooks.sendTest({ ...actor, id });
  }

  @Get(":id/deliveries")
  @ApiResult(cursorPage(webhookDeliveryResponse))
  async findDeliveries(
    @Param("id") id: string,
    @Query({ schema: webhookDeliveriesQueryDto }) query: WebhookDeliveriesQuery,
    @Actor() actor: UserActor,
  ) {
    return this.webhooks.listDeliveries({ ...actor, id, query });
  }
}
