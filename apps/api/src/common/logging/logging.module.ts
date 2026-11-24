import type { IncomingMessage, ServerResponse } from "node:http";

import { Module, RequestMethod } from "@nestjs/common";
import { logger, redactQueryValues } from "@openperf/server/logging";
import { LoggerModule } from "nestjs-pino";

import { NestLogger } from "./nest-logger";

const describeRequest = (request: IncomingMessage, response: ServerResponse) => {
  return {
    module: "http",
    method: request.method,
    path: request.url?.split("?", 1)[0],
    status: response.statusCode,
  };
};

const formatMessage = (request: IncomingMessage, response: ServerResponse) => {
  const { method, path, status } = describeRequest(request, response);

  return `${method} ${path} ${status}`;
};

@Module({
  imports: [
    LoggerModule.forRoot({
      pinoHttp: {
        logger,
        serializers: { err: redactQueryValues },
        quietReqLogger: true,
        quietResLogger: true,
        customAttributeKeys: { reqId: "requestId", responseTime: "durationMs" },
        autoLogging: { ignore: (request) => request.method === "OPTIONS" },
        customLogLevel: (_request, response, err) => {
          return err || response.statusCode >= 500 ? "error" : "info";
        },
        customSuccessMessage: formatMessage,
        customErrorMessage: formatMessage,
        customSuccessObject: (request, response, { durationMs }: { durationMs: number }) => {
          return { ...describeRequest(request, response), durationMs };
        },
        customErrorObject: (
          request,
          response,
          _error,
          { durationMs, err }: { durationMs: number; err: Error },
        ) => {
          return { ...describeRequest(request, response), durationMs, err };
        },
      },
      exclude: [{ path: "health/*path", method: RequestMethod.ALL }],
      assignResponse: true,
    }),
  ],
  providers: [NestLogger],
  exports: [NestLogger],
})
export class LoggingModule {}
