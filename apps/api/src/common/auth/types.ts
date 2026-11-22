import type { ApiTokenPrincipal } from "@openperf/server/access";
import type { FastifyRequest } from "fastify";

export type AccessLevel = "owner" | "read" | "write";

export interface ActorOptions {
  apiToken?: boolean;
}

export interface ActorTarget extends UserActor {
  id: string;
}

export interface AuthenticatedRequest extends FastifyRequest {
  apiToken?: ApiTokenPrincipal;
  organizationId?: string | undefined;
  organizationRole?: null | string;
  session?: {
    session?: {
      activeOrganizationId?: null | string | undefined;
    };
    user?: {
      email?: string;
      id?: string;
      name?: string;
    };
  };
}

export interface RequestActor {
  organizationId: string;
  userId: null | string;
}

export type RouteAccess = "authenticated" | AccessLevel;

export interface UserActor {
  organizationId: string;
  userId: string;
}
