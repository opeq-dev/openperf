import { Injectable } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import { apiToken, type Database, user } from "@openperf/server/postgres";
import { and, desc, eq, getTableColumns } from "drizzle-orm";
import { omit } from "radashi";

import { AuditService } from "../../common/audit";
import type { ActorTarget, UserActor } from "../../common/auth";
import { buildApiError, requireCreated, requireFound } from "../../common/http";
import type { ApiTokenCreate } from "./dto";
import { createApiToken } from "./libs";
import type { ApiTokenCreated } from "./response";

interface CreateParams extends ApiTokenCreate, UserActor {}

const apiTokenColumns = omit(getTableColumns(apiToken), ["createdBy", "tokenHash"]);

@Injectable()
export class ApiTokenService {
  constructor(
    @InjectDrizzle() private readonly database: Database,
    private readonly auditLog: AuditService,
  ) {}

  async findAll({ organizationId }: UserActor) {
    return this.database
      .select({ ...apiTokenColumns, createdBy: { id: user.id, name: user.name } })
      .from(apiToken)
      .leftJoin(user, eq(user.id, apiToken.createdBy))
      .where(eq(apiToken.organizationId, organizationId))
      .orderBy(desc(apiToken.createdAt), desc(apiToken.id));
  }

  async create({
    organizationId,
    userId,
    name,
    scope,
    expiresAt,
  }: CreateParams): Promise<ApiTokenCreated> {
    const secret = createApiToken();

    const [created] = await this.database
      .insert(apiToken)
      .values({
        organizationId,
        name,
        scope,
        tokenHash: secret.tokenHash,
        start: secret.start,
        createdBy: userId,
        expiresAt: expiresAt === null ? null : new Date(expiresAt),
      })
      .returning(apiTokenColumns);

    const token = requireCreated(created, "API token");

    await this.auditLog.record({
      action: "api_token.created",
      target: { type: "api_token", id: token.id, label: token.name },
      details: { scope, expiresAt },
    });

    const [creator] = await this.database
      .select({ id: user.id, name: user.name })
      .from(user)
      .where(eq(user.id, userId))
      .limit(1);

    return { ...token, createdBy: creator ?? null, token: secret.token };
  }

  async remove({ organizationId, id }: ActorTarget) {
    const [removed] = await this.database
      .delete(apiToken)
      .where(and(eq(apiToken.id, id), eq(apiToken.organizationId, organizationId)))
      .returning({ id: apiToken.id, name: apiToken.name });

    const found = requireFound(
      removed,
      buildApiError("API_TOKEN_NOT_FOUND", "API token not found"),
    );

    await this.auditLog.record({
      action: "api_token.revoked",
      target: { type: "api_token", id: found.id, label: found.name },
    });

    return { id: found.id };
  }
}
