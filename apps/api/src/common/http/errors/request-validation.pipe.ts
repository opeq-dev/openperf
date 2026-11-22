import { BadRequestException, StandardSchemaValidationPipe } from "@nestjs/common";
import type { ApiErrorCode } from "@openperf/shared";

export const requestValidationPipe = new StandardSchemaValidationPipe({
  exceptionFactory: () =>
    new BadRequestException({
      code: "VALIDATION_ERROR" satisfies ApiErrorCode,
      message: "Request validation failed",
      details: null,
    }),
});
