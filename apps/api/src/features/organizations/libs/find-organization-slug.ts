import { type Database, organization } from "@openperf/server/postgres";
import { eq } from "drizzle-orm";

interface FindOrganizationSlugParams {
  database: Database;
  organizationId: string;
}

export const findOrganizationSlug = async (params: FindOrganizationSlugParams) => {
  const [found] = await params.database
    .select({ slug: organization.slug })
    .from(organization)
    .where(eq(organization.id, params.organizationId))
    .limit(1);

  return found?.slug ?? null;
};
