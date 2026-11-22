import { UnauthorizedException } from "@nestjs/common";

import { buildApiError } from "../../http";
import type { AuthenticatedRequest } from "../types";

export const getSessionUser = (request: AuthenticatedRequest) => {
  const id = request.session?.user?.id;

  if (!id) {
    throw new UnauthorizedException(
      buildApiError("AUTHENTICATION_REQUIRED", "Authentication required"),
    );
  }

  return { id };
};
