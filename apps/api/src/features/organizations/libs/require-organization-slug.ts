import { BadRequestException } from "@nestjs/common";
import type { Database } from "@openperf/server/postgres";

import { buildApiError } from "../../../common/http";
import { findOrganizationSlug } from "./find-organization-slug";

interface RequireOrganizationSlugParams {
  database: Database;
  findSlug?: typeof findOrganizationSlug;
  organizationId: string;
}

export const requireOrganizationSlug = async (params: RequireOrganizationSlugParams) => {
  const slug = await (params.findSlug ?? findOrganizationSlug)({
    database: params.database,
    organizationId: params.organizationId,
  });

  if (!slug) {
    throw new BadRequestException(buildApiError("ORGANIZATION_REQUIRED", "Select an organization"));
  }

  return slug;
};
