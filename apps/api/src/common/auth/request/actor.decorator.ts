import { createParamDecorator, type ExecutionContext, ForbiddenException } from "@nestjs/common";

import { buildApiError } from "../../http";
import type { ActorOptions, AuthenticatedRequest, UserActor } from "../types";
import { getActor } from "./get-actor";
import { getSessionUser } from "./get-session-user";

export const Actor = createParamDecorator(
  (options: ActorOptions | undefined, context: ExecutionContext) => {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    if (options?.apiToken) {
      return getActor(request);
    }

    if (request.apiToken) {
      throw new ForbiddenException(
        buildApiError("API_TOKEN_NOT_ALLOWED", "API tokens can't use this endpoint"),
      );
    }

    return {
      organizationId: request.organizationId ?? "",
      userId: getSessionUser(request).id,
    } satisfies UserActor;
  },
);
