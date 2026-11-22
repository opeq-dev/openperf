import { BadRequestException, HttpException, HttpStatus } from "@nestjs/common";
import { ExecutionContextHost } from "@nestjs/core/helpers/execution-context-host";
import { AuditError } from "@openperf/server/audit";
import { TelemetryError } from "@openperf/server/clickhouse";
import { describe, expect, it, vi } from "vite-plus/test";

import { GlobalExceptionFilter } from "./global-exception.filter";

const catchError = (error: unknown) => {
  const raw: Record<string, unknown> = {};
  const send = vi.fn<(body: unknown) => void>();
  const status = vi.fn<(code: number) => { send: typeof send }>(() => ({ send }));

  new GlobalExceptionFilter().catch(
    error,
    new ExecutionContextHost([{ id: "req-1" }, { raw, status }]),
  );

  return { status: status.mock.calls[0]?.[0], body: send.mock.calls[0]?.[0], raw };
};

describe("GlobalExceptionFilter", () => {
  it.each([
    {
      name: "a telemetry bad request",
      error: new TelemetryError("bad_request", "CURSOR_INVALID", "Bad query"),
      status: 400,
      code: "CURSOR_INVALID",
      message: "Bad query",
    },
    {
      name: "a missing telemetry resource",
      error: new TelemetryError("not_found", "TRACE_NOT_FOUND", "No trace"),
      status: 404,
      code: "TRACE_NOT_FOUND",
      message: "No trace",
    },
    {
      name: "an audit error",
      error: new AuditError("CURSOR_INVALID", "Bad cursor"),
      status: 400,
      code: "CURSOR_INVALID",
      message: "Bad cursor",
    },
    {
      name: "a rate limit without a code",
      error: new HttpException({ message: "Slow down" }, HttpStatus.TOO_MANY_REQUESTS),
      status: 429,
      code: "RATE_LIMITED",
      message: "Slow down",
    },
    {
      name: "an http error without a code",
      error: new HttpException({ message: "Nope" }, HttpStatus.CONFLICT),
      status: 409,
      code: "HTTP_409",
      message: "Nope",
    },
    {
      name: "an http error with a string body",
      error: new HttpException("Plain text", HttpStatus.FORBIDDEN),
      status: 403,
      code: "HTTP_403",
      message: "Plain text",
    },
    {
      name: "an http error with its own code",
      error: new BadRequestException({ code: "VALIDATION_ERROR", message: "Invalid" }),
      status: 400,
      code: "VALIDATION_ERROR",
      message: "Invalid",
    },
    {
      name: "an http error with an object body without a message",
      error: new HttpException({}, HttpStatus.GONE),
      status: 410,
      code: "HTTP_410",
      message: "Request failed",
    },
  ])("should answer $status with $code for $name", ({ error, status, code, message }) => {
    const sent = catchError(error);

    expect(sent).toEqual({
      status,
      body: { code, message, details: null, requestId: "req-1" },
      raw: {},
    });
  });

  it.each([
    { name: "an unknown error", error: new Error("database password leaked"), code: "HTTP_500" },
    {
      name: "a 5xx http error",
      error: new HttpException({ message: "upstream secret" }, HttpStatus.BAD_GATEWAY),
      code: "HTTP_502",
    },
  ])("should hide the message and attach the error for $name", ({ error, code }) => {
    const sent = catchError(error);

    expect(sent.body).toMatchObject({ code, message: "Internal server error" });
    expect(sent.raw["err"]).toBe(error);
  });
});
