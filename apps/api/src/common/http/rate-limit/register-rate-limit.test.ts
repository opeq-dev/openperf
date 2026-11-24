import "reflect-metadata";
import { afterAll, describe, expect, it } from "bun:test";

import { Controller, Get } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { FastifyAdapter, type NestFastifyApplication } from "@nestjs/platform-fastify";

import { createTestEnvironment } from "../../../testing";
import { StateRedis } from "../../stores";
import { registerRateLimit } from "./register-rate-limit";

@Controller("api/v1/ping")
class PingController {
  @Get()
  ping() {
    return { ok: true };
  }
}

const app = await NestFactory.create<NestFastifyApplication>(
  {
    module: PingController,
    controllers: [PingController],
    providers: [
      { provide: StateRedis, useValue: { send: () => Promise.reject(new Error("redis is down")) } },
    ],
  },
  new FastifyAdapter(),
  { logger: false },
);
await registerRateLimit(app, { ...createTestEnvironment(), NODE_ENV: "production" });
await app.init();
await app.getHttpAdapter().getInstance().ready();

afterAll(() => app.close());

describe("registerRateLimit", () => {
  it("should let a request through when Redis can't count it", async () => {
    const response = await app.inject({ method: "GET", url: "/api/v1/ping" });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ ok: true });
  });
});
