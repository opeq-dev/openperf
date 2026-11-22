import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import {
  type BuildFileUrlParams,
  type CodeRuntime,
  findCodeIntegration,
  type Integrations,
  syncRepositories,
} from "@openperf/server/integrations";
import {
  type CodeProvider,
  type Database,
  type integration,
  repository,
} from "@openperf/server/postgres";
import { and, asc, eq } from "drizzle-orm";

import type { ActorTarget } from "../../common/auth";
import { buildApiError, requireFound } from "../../common/http";
import { INTEGRATIONS, runIntegrationCall, toIntegrationHttpException } from "./libs";
import type { RepositorySummary } from "./response";

interface CodeIntegration {
  code: CodeRuntime;
  found: typeof integration.$inferSelect;
}

interface RequireCodeIntegrationParams {
  id: string;
  organizationId: string;
}

interface RunParams<T> {
  integrationId: string;
  organizationId: string;
  run: (code: CodeRuntime, credentials: string) => Promise<T>;
}

@Injectable()
export class IntegrationCodeService {
  constructor(
    @InjectDrizzle() private readonly database: Database,
    @Inject(INTEGRATIONS) private readonly integrations: Integrations,
  ) {}

  private async requireCodeIntegration(
    params: RequireCodeIntegrationParams,
  ): Promise<CodeIntegration> {
    const target = requireFound(
      await findCodeIntegration({
        database: this.database,
        integrations: this.integrations,
        integrationId: params.id,
        organizationId: params.organizationId,
      }),
      buildApiError("INTEGRATION_NOT_FOUND", "Integration not found"),
    );

    if (!target.code) {
      throw new BadRequestException(
        buildApiError(
          "INTEGRATION_NOT_CONFIGURED",
          `${target.found.provider} is not configured on this server`,
        ),
      );
    }

    return { found: target.found, code: target.code };
  }

  private async readRepositories(integrationId: string): Promise<RepositorySummary[]> {
    return this.database
      .select({
        id: repository.id,
        integrationId: repository.integrationId,
        provider: repository.provider,
        name: repository.name,
        url: repository.url,
        defaultBranch: repository.defaultBranch,
      })
      .from(repository)
      .where(and(eq(repository.integrationId, integrationId), eq(repository.status, "active")))
      .orderBy(asc(repository.name), asc(repository.id));
  }

  async listRepositories(params: ActorTarget) {
    const target = await this.requireCodeIntegration(params);
    return this.readRepositories(target.found.id);
  }

  async syncRepositories(params: ActorTarget) {
    const target = await this.requireCodeIntegration(params);

    await syncRepositories({ database: this.database, ...target }).catch((error: unknown) => {
      throw toIntegrationHttpException(error);
    });

    return this.readRepositories(target.found.id);
  }

  buildFileUrl(provider: CodeProvider, params: BuildFileUrlParams) {
    return this.integrations.code(provider)?.buildFileUrl(params) ?? null;
  }

  async run<T>(params: RunParams<T>): Promise<T> {
    const target = await this.requireCodeIntegration({
      organizationId: params.organizationId,
      id: params.integrationId,
    });

    return runIntegrationCall({
      database: this.database,
      integrationId: target.found.id,
      run: () => params.run(target.code, target.found.credentials),
    });
  }
}
