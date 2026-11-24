import { type Database, release, releaseProject } from "../../../platform/postgres";

interface InsertTestReleaseProjectParams {
  createdAt: string;
  id?: string;
  organizationId?: string;
  projectId: string;
  releaseVersion?: string;
  version: string;
}

export const insertTestReleaseProject = async (
  database: Database,
  params: InsertTestReleaseProjectParams,
) => {
  const releaseVersion = params.releaseVersion ?? params.version;
  const [created] = await database
    .insert(release)
    .values({
      organizationId: params.organizationId ?? params.projectId,
      version: releaseVersion,
      createdAt: new Date(params.createdAt),
    })
    .onConflictDoUpdate({
      target: [release.organizationId, release.version],
      set: { version: releaseVersion },
    })
    .returning({ id: release.id });

  if (!created) {
    throw new Error("Expected a release");
  }

  const [component] = await database
    .insert(releaseProject)
    .values({
      ...(params.id ? { id: params.id } : {}),
      releaseId: created.id,
      projectId: params.projectId,
      version: params.version,
      createdAt: new Date(params.createdAt),
    })
    .returning();

  if (!component) {
    throw new Error("Expected a release component");
  }

  return component;
};
