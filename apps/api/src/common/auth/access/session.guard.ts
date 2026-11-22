import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { InjectDrizzle } from "@nestjs/drizzle";
import { findApiToken, findMemberRole, readApiToken } from "@openperf/server/access";
import type { RateLimiter } from "@openperf/server/http";
import type { Database } from "@openperf/server/postgres";
import { writableMemberRoles } from "@openperf/shared";
import { PinoLogger } from "nestjs-pino";

import { buildApiError } from "../../http";
import type { Auth } from "../better-auth";
import { AuthFailureLimiter, AuthToken, ORGANIZATION_HEADER } from "../constants";
import { getAuthHeaders } from "../request";
import type { AccessLevel, AuthenticatedRequest } from "../types";
import { Access } from "./access.decorator";
import { AllowApiToken } from "./allow-api-token.decorator";
import { Public } from "./public.decorator";

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Inject(AuthToken) private readonly auth: Auth,
    @Inject(AuthFailureLimiter) private readonly authFailures: RateLimiter,
    @InjectDrizzle() private readonly database: Database,
    private readonly logger: PinoLogger,
  ) {}

  private async authenticate(request: AuthenticatedRequest) {
    const token = readApiToken(request.headers.authorization);

    if (token) {
      if ((await this.authFailures.getRetryDelay(request.ip)) !== null) {
        throw new HttpException(
          buildApiError("RATE_LIMITED", "Too many invalid API tokens"),
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }

      const principal = await findApiToken({ database: this.database, token });

      if (!principal) {
        await this.authFailures.consume(request.ip);
        throw new UnauthorizedException(buildApiError("API_TOKEN_INVALID", "Invalid API token"));
      }

      request.apiToken = principal;
      this.logger.assign({ organizationId: principal.organizationId, apiTokenId: principal.id });
      return;
    }

    const session = await this.auth.api.getSession({
      headers: getAuthHeaders(request),
    });

    if (!session) {
      throw new UnauthorizedException(
        buildApiError("AUTHENTICATION_REQUIRED", "Authentication required"),
      );
    }

    request.session = session;

    const value = request.headers[ORGANIZATION_HEADER];
    const trimmed = (Array.isArray(value) ? value[0] : value)?.trim();
    const header = trimmed === "" ? undefined : trimmed;
    const organizationId = header ?? session.session.activeOrganizationId ?? undefined;

    request.organizationId = organizationId;
    this.logger.assign({ organizationId, userId: session.user.id });
    request.organizationRole = organizationId
      ? await findMemberRole({ database: this.database, organizationId, userId: session.user.id })
      : null;

    if (header && !request.organizationRole) {
      throw new ForbiddenException(
        buildApiError("ORGANIZATION_ACCESS_DENIED", "Organization access denied"),
      );
    }
  }

  private authorize(request: AuthenticatedRequest, access: AccessLevel) {
    if (request.apiToken) {
      if (access === "owner") {
        throw new ForbiddenException(
          buildApiError("API_TOKEN_NOT_ALLOWED", "API tokens can't use this endpoint"),
        );
      }

      if (access === "write" && request.apiToken.scope === "read") {
        throw new ForbiddenException(
          buildApiError("API_TOKEN_NOT_ALLOWED", "This API token can only read"),
        );
      }

      return;
    }

    if (!request.organizationId) {
      throw new BadRequestException(
        buildApiError("ORGANIZATION_REQUIRED", "Select an organization"),
      );
    }

    if (!request.organizationRole) {
      throw new ForbiddenException(
        buildApiError("ORGANIZATION_ACCESS_DENIED", "Organization access denied"),
      );
    }

    if (access === "write" && !writableMemberRoles.has(request.organizationRole)) {
      throw new ForbiddenException(
        buildApiError("ORGANIZATION_WRITE_ACCESS_DENIED", "Organization write access denied"),
      );
    }

    if (access === "owner" && request.organizationRole !== "owner") {
      throw new ForbiddenException(
        buildApiError("ORGANIZATION_OWNER_ACCESS_DENIED", "Only the organization owner has access"),
      );
    }
  }

  async canActivate(context: ExecutionContext) {
    const targets = [context.getHandler(), context.getClass()];

    if (this.reflector.getAllAndOverride(Public, targets)) {
      return true;
    }

    const access = this.reflector.getAllAndOverride(Access, targets);

    if (!access) {
      throw new Error(
        `${context.getClass().name}.${context.getHandler().name} declares neither @Public nor @Access`,
      );
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    await this.authenticate(request);

    if (request.apiToken && !this.reflector.getAllAndOverride(AllowApiToken, targets)) {
      throw new ForbiddenException(
        buildApiError("API_TOKEN_NOT_ALLOWED", "API tokens can't use this endpoint"),
      );
    }

    if (access !== "authenticated") {
      this.authorize(request, access);
    }

    return true;
  }
}
