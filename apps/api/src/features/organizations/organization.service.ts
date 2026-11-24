import { ForbiddenException, Inject, Injectable } from "@nestjs/common";
import { InjectDrizzle } from "@nestjs/drizzle";
import { resolveProjectIds } from "@openperf/server/access";
import { authSchema, type Database } from "@openperf/server/postgres";
import { eq } from "drizzle-orm";

import { AuditService, buildChanges } from "../../common/audit";
import { buildApiError, requireFound } from "../../common/http";
import { getOrganizationLogoPrefix, ImageStorageService } from "../../common/images";
import { ENVIRONMENT, type Environment } from "../../config";
import { getOrganizationLogoUrl } from "./libs";

interface OrganizationLogoParams {
  organizationId: string;
}

interface ReadLogoParams {
  organizationId: string;
  version: string;
}

interface ResolveProjectIdsParams {
  organizationId: string;
  requestedProjectIds?: string[];
}

interface SaveLogoParams {
  logo: null | string;
  organizationId: string;
}

interface UploadLogoParams extends OrganizationLogoParams {
  readImage: () => Promise<Buffer>;
}

@Injectable()
export class OrganizationService {
  constructor(
    @InjectDrizzle() private readonly database: Database,
    private readonly images: ImageStorageService,
    private readonly auditLog: AuditService,
    @Inject(ENVIRONMENT) private readonly environment: Environment,
  ) {}

  private async saveLogo({ logo, organizationId }: SaveLogoParams) {
    const [row] = await this.database
      .select({ name: authSchema.organization.name, logo: authSchema.organization.logo })
      .from(authSchema.organization)
      .where(eq(authSchema.organization.id, organizationId));
    const existing = requireFound(
      row,
      buildApiError("ORGANIZATION_ACCESS_DENIED", "Organization access denied"),
    );

    await this.database
      .update(authSchema.organization)
      .set({ logo })
      .where(eq(authSchema.organization.id, organizationId));

    await this.auditLog.record({
      action: "organization.updated",
      target: { type: "organization", id: organizationId, label: existing.name },
      details: buildChanges({ logo: existing.logo }, { logo }),
    });
  }

  async resolveProjectIds(params: ResolveProjectIdsParams) {
    const projectIds = await resolveProjectIds({ database: this.database, ...params });

    if (!projectIds) {
      throw new ForbiddenException(
        buildApiError(
          "PROJECT_OUTSIDE_ORGANIZATION",
          "One or more projects are outside the selected organization",
        ),
      );
    }

    return projectIds;
  }

  async uploadLogo(params: UploadLogoParams) {
    const prefix = getOrganizationLogoPrefix(params.organizationId);
    const version = await this.images.write({ prefix, readImage: params.readImage });
    const logo = getOrganizationLogoUrl({
      apiOrigin: this.environment.API_ORIGIN,
      organizationId: params.organizationId,
      version,
    });

    await this.saveLogo({ logo, organizationId: params.organizationId });
    await this.images.deleteAll({ prefix, keep: version });

    return { logo };
  }

  async removeLogo(params: OrganizationLogoParams) {
    await this.saveLogo({ logo: null, organizationId: params.organizationId });
    await this.images.deleteAll({ prefix: getOrganizationLogoPrefix(params.organizationId) });

    return { logo: null };
  }

  async readLogo(params: ReadLogoParams) {
    return this.images.read({
      prefix: getOrganizationLogoPrefix(params.organizationId),
      version: params.version,
    });
  }
}
