import { createDsn, type DemoService, demoServices } from "@openperf/server/ingest";
import { type Database, organization, project } from "@openperf/server/postgres";
import { and, eq, inArray, or } from "drizzle-orm";
import { objectify } from "radashi";
import { ulid } from "ulid";

import type { SeedProjects } from "./types";

interface ResolveSeedProjectsParams {
  database: Database;
  reference: string;
}

const isDemoService = (slug: string): slug is DemoService =>
  demoServices.some((service) => service.key === slug);

export const resolveSeedProjects = async (params: ResolveSeedProjectsParams) => {
  const [target] = await params.database
    .select({ id: organization.id, name: organization.name, slug: organization.slug })
    .from(organization)
    .where(or(eq(organization.id, params.reference), eq(organization.slug, params.reference)));

  if (!target) {
    throw new Error(`Organization "${params.reference}" not found`);
  }

  await params.database
    .insert(project)
    .values(
      demoServices.map((service) => ({
        id: ulid(),
        organizationId: target.id,
        name: service.name,
        slug: service.key,
        type: service.type,
        color: service.color,
        dsn: createDsn(),
      })),
    )
    .onConflictDoNothing({ target: [project.organizationId, project.slug] });

  const rows = await params.database
    .select({ id: project.id, slug: project.slug })
    .from(project)
    .where(
      and(
        eq(project.organizationId, target.id),
        inArray(
          project.slug,
          demoServices.map((service) => service.key),
        ),
      ),
    );

  return {
    organization: target,
    projects: objectify(
      rows.flatMap((row) => (isDemoService(row.slug) ? [{ service: row.slug, id: row.id }] : [])),
      (row) => row.service,
      (row) => row.id,
    ) satisfies SeedProjects,
  };
};
