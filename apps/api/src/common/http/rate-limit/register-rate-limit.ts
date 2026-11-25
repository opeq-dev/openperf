import rateLimit, { type FastifyRateLimitStore } from "@fastify/rate-limit";
import { HttpException, HttpStatus } from "@nestjs/common";
import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { incrementRateLimit } from "@openperf/server/http";
import type { ApiErrorCode } from "@openperf/shared";
import type { FastifyRequest } from "fastify";

import type { Environment } from "../../../config";
import { StateRedis } from "../../stores";
import { isRateLimitEnabled } from "./is-rate-limit-enabled";

const LIMITED_PREFIX = "/api/v1/";
const RATE_LIMIT_WINDOW_MS = 60_000;

export const registerRateLimit = async (app: NestFastifyApplication, environment: Environment) => {
  if (!isRateLimitEnabled(environment)) {
    return;
  }

  const redis = app.get(StateRedis);

  await app.register(rateLimit, {
    global: true,
    max: environment.API_RATE_LIMIT_PER_MINUTE,
    timeWindow: RATE_LIMIT_WINDOW_MS,
    store: class RedisRateLimitStore implements FastifyRateLimitStore {
      incr(...[key, callback, timeWindow]: Parameters<FastifyRateLimitStore["incr"]>) {
        incrementRateLimit({
          amount: 1,
          redis,
          key: `api:ratelimit:${key}`,
          windowMs: timeWindow,
        }).then(
          ({ count, ttlMs }) => callback(null, { current: count, ttl: ttlMs }),
          (error: unknown) => callback(error instanceof Error ? error : new Error(String(error))),
        );
      }

      child() {
        return this;
      }
    },
    skipOnError: true,
    keyGenerator: (request) => `ip:${request.ip}`,
    allowList: (request: FastifyRequest) => !request.url.startsWith(LIMITED_PREFIX),
    errorResponseBuilder: (request, context) => {
      return new HttpException(
        {
          code: "RATE_LIMITED" satisfies ApiErrorCode,
          message: `Too many requests, retry in ${context.after}`,
          details: null,
          requestId: request.id,
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    },
  });
};
