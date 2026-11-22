import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from "@nestjs/common";
import { AuditError } from "@openperf/server/audit";
import { TelemetryError } from "@openperf/server/clickhouse";
import type { ApiErrorCode } from "@openperf/shared";
import type { FastifyReply, FastifyRequest } from "fastify";

const TOO_MANY_REQUESTS_STATUS: number = HttpStatus.TOO_MANY_REQUESTS;
const INTERNAL_SERVER_ERROR_STATUS: number = HttpStatus.INTERNAL_SERVER_ERROR;

const telemetryErrorStatuses = {
  bad_request: HttpStatus.BAD_REQUEST,
  not_found: HttpStatus.NOT_FOUND,
} as const satisfies Record<TelemetryError["kind"], HttpStatus>;

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private describe(error: unknown) {
    if (error instanceof TelemetryError) {
      return {
        status: telemetryErrorStatuses[error.kind],
        code: error.code,
        message: error.message,
      };
    }

    if (error instanceof AuditError) {
      return { status: HttpStatus.BAD_REQUEST, code: error.code, message: error.message };
    }

    const status =
      error instanceof HttpException ? error.getStatus() : INTERNAL_SERVER_ERROR_STATUS;
    const response = error instanceof HttpException ? error.getResponse() : null;
    const fallbackCode =
      status === TOO_MANY_REQUESTS_STATUS
        ? ("RATE_LIMITED" satisfies ApiErrorCode)
        : `HTTP_${status}`;
    const code =
      typeof response === "object" &&
      response &&
      "code" in response &&
      typeof response.code === "string"
        ? response.code
        : fallbackCode;

    if (status >= INTERNAL_SERVER_ERROR_STATUS) {
      return { status, code, message: "Internal server error" };
    }

    if (typeof response === "string") {
      return { status, code, message: response };
    }

    if (typeof response === "object" && response && "message" in response) {
      return { status, code, message: String(response.message) };
    }

    return { status, code, message: "Request failed" };
  }

  catch(error: unknown, host: ArgumentsHost) {
    const context = host.switchToHttp();
    const reply = context.getResponse<FastifyReply>();
    const { status, code, message } = this.describe(error);

    if (status >= INTERNAL_SERVER_ERROR_STATUS) {
      Object.assign(reply.raw, { err: error });
    }

    return reply
      .status(status)
      .send({ code, message, details: null, requestId: context.getRequest<FastifyRequest>().id });
  }
}
