import { NotFoundException } from "@nestjs/common";

import type { buildApiError } from "./build-api-error";

export const requireFound = <T>(
  value: null | T | undefined,
  error: ReturnType<typeof buildApiError>,
) => {
  if (value === null || value === undefined) {
    throw new NotFoundException(error);
  }

  return value;
};
