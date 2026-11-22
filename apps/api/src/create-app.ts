import "reflect-metadata";
import type { IncomingMessage } from "node:http";

import type { FastifyCorsOptions } from "@fastify/cors";
import fastifyMultipart from "@fastify/multipart";
import { StandardSchemaSerializerInterceptor } from "@nestjs/common";
import { NestFactory, Reflector } from "@nestjs/core";
import { FastifyAdapter, type NestFastifyApplication } from "@nestjs/platform-fastify";
import { createProxyTrust } from "@openperf/server/http";
import { readRequestId, REQUEST_ID_HEADER } from "@openperf/server/logging";
import {
  SOURCE_MAP_UPLOAD_MAX_FILE_BYTES,
  SOURCE_MAP_UPLOAD_MAX_FILES,
} from "@openperf/shared/source-maps";
import type { FastifyRequest } from "fastify";

import { AppModule } from "./app.module";
import { AuditContextInterceptor } from "./common/audit";
import { registerAuthRoutes } from "./common/auth";
import {
  createOpenApiDocument,
  GlobalExceptionFilter,
  registerRateLimit,
  requestValidationPipe,
} from "./common/http";
import { NestLogger } from "./common/logging";
import { type Environment } from "./config";

const createCorsDelegator =
  (environment: Environment) =>
  (
    _request: FastifyRequest,
    callback: (error: Error | null, options: FastifyCorsOptions) => void,
  ) =>
    callback(null, {
      origin: environment.APP_DASHBOARD_ORIGIN,
      credentials: true,
      methods: ["GET", "HEAD", "POST", "PATCH", "PUT", "DELETE"],
    });

export const createApp = async (environment: Environment) => {
  const isTrustedProxy = createProxyTrust(environment.TRUSTED_PROXIES);
  const adapter = new FastifyAdapter({
    trustProxy: environment.TRUSTED_PROXIES,
    genReqId: (request: IncomingMessage) => {
      return readRequestId({
        address: request.socket.remoteAddress,
        header: request.headers[REQUEST_ID_HEADER],
        isTrustedProxy,
      });
    },
  });

  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule.forRoot(environment),
    adapter,
    { bufferLogs: true },
  );

  app.useLogger(app.get(NestLogger));
  await registerRateLimit(app, environment);

  await app.register(fastifyMultipart, {
    preservePath: true,
    limits: {
      fileSize: SOURCE_MAP_UPLOAD_MAX_FILE_BYTES,
      files: SOURCE_MAP_UPLOAD_MAX_FILES,
      fields: 0,
    },
  });

  registerAuthRoutes(app, environment);

  app.enableCors({ delegator: createCorsDelegator(environment) });

  app.useGlobalPipes(requestValidationPipe);
  app.useGlobalInterceptors(
    new AuditContextInterceptor(),
    new StandardSchemaSerializerInterceptor(app.get(Reflector)),
  );
  app.useGlobalFilters(new GlobalExceptionFilter());

  if (environment.NODE_ENV !== "production") {
    const document = createOpenApiDocument(app);
    app
      .getHttpAdapter()
      .getInstance()
      .get("/openapi.json", async (_request, reply) => reply.send(document));
  }

  app.enableShutdownHooks();

  return app;
};
