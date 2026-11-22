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
@Access("read")
@Controller("api/v1/alert-rules")
export class AlertRuleController {
  constructor(private readonly rules: AlertRuleService) {}

  @Get()
  @ApiResult(z.array(alertRuleResponse))
  async findAll(
    @Query({ schema: alertRulesQueryDto }) query: AlertRulesQuery,
    @Actor() actor: UserActor,
  ) {
    return this.rules.findAll({ ...actor, projectId: query.projectId });
  }

  @Get(":id")
  @ApiResult(alertRuleDetailResponse)
  async findOne(@Param("id") id: string, @Actor() actor: UserActor) {
    return this.rules.findOne({ ...actor, id });
  }

  @Access("write")
  @Post()
  @ApiResult(alertRuleResponse, 201)
  async create(
    @Body({ schema: alertRuleCreateDto }) input: AlertRuleCreate,
    @Actor() actor: UserActor,
  ) {
    return this.rules.create({ ...actor, input });
  }

  @Access("write")
  @Patch(":id")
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
  @ApiResult(z.object({ id: z.string() }))
  async remove(@Param("id") id: string, @Actor() actor: UserActor) {
    return this.rules.remove({ ...actor, id });
  }

  @Put(":id/subscription")
  @ApiResult(alertSubscriptionResponse)
  async subscribe(@Param("id") id: string, @Actor() actor: UserActor) {
    return this.rules.setSubscription({ ...actor, id, subscribed: true });
  }

  @Delete(":id/subscription")
  @ApiResult(alertSubscriptionResponse)
  async unsubscribe(@Param("id") id: string, @Actor() actor: UserActor) {
    return this.rules.setSubscription({ ...actor, id, subscribed: false });
  }

  @Access("write")
  @Post(":id/test")
  @HttpCode(202)
  @ApiResult(alertTestQueuedResponse)
  async sendTest(@Param("id") id: string, @Actor() actor: UserActor) {
    return this.rules.sendTest({ ...actor, id });
  }
}
