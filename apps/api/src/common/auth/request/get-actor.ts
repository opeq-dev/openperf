import type { AuthenticatedRequest, RequestActor } from "../types";
import { getSessionUser } from "./get-session-user";

export const getActor = (request: AuthenticatedRequest): RequestActor =>
  request.apiToken
    ? { organizationId: request.apiToken.organizationId, userId: null }
    : { organizationId: request.organizationId ?? "", userId: getSessionUser(request).id };
