import { applyDecorators } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiForbiddenResponse,
  ApiInternalServerErrorResponse,
  ApiNotFoundResponse,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";

import { errorResponse } from "./error.response";

const standardSchema = errorResponse;

export const ApiErrors = () =>
  applyDecorators(
    ApiBadRequestResponse({ standardSchema, description: "Validation or request error" }),
    ApiUnauthorizedResponse({ standardSchema, description: "Not authenticated" }),
    ApiForbiddenResponse({ standardSchema, description: "Access denied" }),
    ApiNotFoundResponse({ standardSchema, description: "Resource not found" }),
    ApiTooManyRequestsResponse({ standardSchema, description: "Rate limited or overloaded" }),
    ApiInternalServerErrorResponse({ standardSchema, description: "Internal server error" }),
  );
