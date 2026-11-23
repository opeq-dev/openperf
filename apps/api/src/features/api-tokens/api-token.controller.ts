import { Body, Controller, Delete, Get, Param, Post } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { z } from "zod";

import { Access, Actor, type UserActor } from "../../common/auth";
import { ApiErrors, ApiResult } from "../../common/http";
import { ApiTokenService } from "./api-token.service";
import { type ApiTokenCreate, apiTokenCreateDto } from "./dto";
import { apiTokenCreatedResponse, apiTokenSummaryResponse } from "./response";

@ApiErrors()
@ApiTags("API tokens")
@Access("read")
@Controller("api/v1/api-tokens")
export class ApiTokenController {
  constructor(private readonly tokens: ApiTokenService) {}

  @Get()
  @ApiOperation({
    summary: "List API tokens",
    description: "Returns the organization's API tokens without their secret values.",
  })
  @ApiResult(z.array(apiTokenSummaryResponse))
  async findAll(@Actor() actor: UserActor) {
    return this.tokens.findAll(actor);
  }

  @Access("write")
  @Post()
  @ApiOperation({
    summary: "Create an API token",
    description: "Creates an organization API token and returns its secret value once.",
  })
  @ApiResult(apiTokenCreatedResponse, 201)
  async create(
    @Body({ schema: apiTokenCreateDto }) input: ApiTokenCreate,
    @Actor() actor: UserActor,
  ) {
    return this.tokens.create({ ...actor, ...input });
  }

  @Access("write")
  @Delete(":id")
  @ApiOperation({
    summary: "Revoke an API token",
    description: "Revokes an API token immediately so it can no longer authenticate requests.",
  })
  @ApiResult(z.object({ id: z.string() }))
  async remove(@Param("id") id: string, @Actor() actor: UserActor) {
    return this.tokens.remove({ ...actor, id });
  }
}
