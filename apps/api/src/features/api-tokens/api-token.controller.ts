import { Body, Controller, Delete, Get, Param, Post } from "@nestjs/common";
import { z } from "zod";

import { Access, Actor, type UserActor } from "../../common/auth";
import { ApiErrors, ApiResult } from "../../common/http";
import { ApiTokenService } from "./api-token.service";
import { type ApiTokenCreate, apiTokenCreateDto } from "./dto";
import { apiTokenCreatedResponse, apiTokenSummaryResponse } from "./response";

@ApiErrors()
@Access("read")
@Controller("api/v1/api-tokens")
export class ApiTokenController {
  constructor(private readonly tokens: ApiTokenService) {}

  @Get()
  @ApiResult(z.array(apiTokenSummaryResponse))
  async findAll(@Actor() actor: UserActor) {
    return this.tokens.findAll(actor);
  }

  @Access("write")
  @Post()
  @ApiResult(apiTokenCreatedResponse, 201)
  async create(
    @Body({ schema: apiTokenCreateDto }) input: ApiTokenCreate,
    @Actor() actor: UserActor,
  ) {
    return this.tokens.create({ ...actor, ...input });
  }

  @Access("write")
  @Delete(":id")
  @ApiResult(z.object({ id: z.string() }))
  async remove(@Param("id") id: string, @Actor() actor: UserActor) {
    return this.tokens.remove({ ...actor, id });
  }
}
