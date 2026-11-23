import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Put,
  Query,
} from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { z } from "zod";

import { Access, Actor, type UserActor } from "../../common/auth";
import { ApiErrors, ApiResult } from "../../common/http";
import { AlertRuleService } from "./alert-rule.service";
import {
  type AlertRuleCreate,
  alertRuleCreateDto,
  type AlertRulesQuery,
  alertRulesQueryDto,
  type AlertRuleUpdate,
  alertRuleUpdateDto,
} from "./dto";
import {
  alertRuleDetailResponse,
  alertRuleResponse,
  alertSubscriptionResponse,
  alertTestQueuedResponse,
} from "./response";

@ApiErrors()
@ApiTags("Alert rules")
@Access("read")
@Controller("api/v1/alert-rules")
export class AlertRuleController {
  constructor(private readonly rules: AlertRuleService) {}

  @Get()
  @ApiOperation({
    summary: "List alert rules",
    description: "Returns alert rules in the active organization, optionally filtered by project.",
  })
  @ApiResult(z.array(alertRuleResponse))
  async findAll(
    @Query({ schema: alertRulesQueryDto }) query: AlertRulesQuery,
    @Actor() actor: UserActor,
  ) {
    return this.rules.findAll({ ...actor, projectId: query.projectId });
  }

  @Get(":id")
  @ApiOperation({
    summary: "Get an alert rule",
    description: "Returns one alert rule with its conditions, channels and delivery history.",
  })
  @ApiResult(alertRuleDetailResponse)
  async findOne(@Param("id") id: string, @Actor() actor: UserActor) {
    return this.rules.findOne({ ...actor, id });
  }

  @Access("write")
  @Post()
  @ApiOperation({
    summary: "Create an alert rule",
    description: "Creates an alert rule for a project or organization.",
  })
  @ApiResult(alertRuleResponse, 201)
  async create(
    @Body({ schema: alertRuleCreateDto }) input: AlertRuleCreate,
    @Actor() actor: UserActor,
  ) {
    return this.rules.create({ ...actor, input });
  }

  @Access("write")
  @Patch(":id")
  @ApiOperation({
    summary: "Update an alert rule",
    description: "Updates an alert rule. Send only the fields to change.",
  })
  @ApiResult(alertRuleResponse)
  async update(
    @Param("id") id: string,
    @Body({ schema: alertRuleUpdateDto }) input: AlertRuleUpdate,
    @Actor() actor: UserActor,
  ) {
    return this.rules.update({ ...actor, id, input });
  }

  @Access("write")
  @Delete(":id")
  @ApiOperation({
    summary: "Delete an alert rule",
    description: "Deletes an alert rule and stops future notifications for it.",
  })
  @ApiResult(z.object({ id: z.string() }))
  async remove(@Param("id") id: string, @Actor() actor: UserActor) {
    return this.rules.remove({ ...actor, id });
  }

  @Put(":id/subscription")
  @ApiOperation({
    summary: "Subscribe to an alert rule",
    description: "Subscribes the signed-in user to email notifications from an alert rule.",
  })
  @ApiResult(alertSubscriptionResponse)
  async subscribe(@Param("id") id: string, @Actor() actor: UserActor) {
    return this.rules.setSubscription({ ...actor, id, subscribed: true });
  }

  @Delete(":id/subscription")
  @ApiOperation({
    summary: "Unsubscribe from an alert rule",
    description: "Unsubscribes the signed-in user from email notifications of an alert rule.",
  })
  @ApiResult(alertSubscriptionResponse)
  async unsubscribe(@Param("id") id: string, @Actor() actor: UserActor) {
    return this.rules.setSubscription({ ...actor, id, subscribed: false });
  }

  @Access("write")
  @Post(":id/test")
  @HttpCode(202)
  @ApiOperation({
    summary: "Send a test alert",
    description: "Queues a test notification through the alert rule's configured channels.",
  })
  @ApiResult(alertTestQueuedResponse)
  async sendTest(@Param("id") id: string, @Actor() actor: UserActor) {
    return this.rules.sendTest({ ...actor, id });
  }
}
