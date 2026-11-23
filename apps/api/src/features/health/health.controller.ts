import { Controller, Get, Res } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import { ApiOperation, ApiServiceUnavailableResponse, ApiTags } from "@nestjs/swagger";
import { checkClickhouseAvailability, checkPostgresAvailability } from "@openperf/server/health";
import { type Database } from "@openperf/server/postgres";
import type { FastifyReply } from "fastify";

import { Public } from "../../common/auth";
import { ApiResult } from "../../common/http";
import { ClickhouseConnection } from "../../common/stores";
import { type Live, liveResponse, type Ready, readyResponse } from "./response";

@ApiTags("Health")
@Public(true)
@Controller("health")
export class HealthController {
  constructor(
    private readonly clickhouse: ClickhouseConnection,
    @InjectDrizzle() private readonly database: Database,
  ) {}

  @Get("live")
  @ApiOperation({
    summary: "Check liveness",
    description: "Returns `200` when the API process is running.",
  })
  @ApiResult(liveResponse)
  live(): Live {
    return { status: "ok" };
  }

  @Get("ready")
  @ApiOperation({
    summary: "Check readiness",
    description:
      "Checks Postgres and ClickHouse connectivity. Returns `200` when ready or `503` while starting.",
  })
  @ApiResult(readyResponse)
  @ApiServiceUnavailableResponse({ standardSchema: readyResponse })
  async ready(@Res({ passthrough: true }) reply: FastifyReply): Promise<Ready> {
    const checks = await Promise.all([
      checkClickhouseAvailability(this.clickhouse),
      checkPostgresAvailability(this.database.$client),
    ]);

    const ready = checks.every(Boolean);
    reply.status(ready ? 200 : 503);
    return { status: ready ? "ok" : "starting" };
  }
}
