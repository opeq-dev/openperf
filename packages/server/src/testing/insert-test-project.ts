import { type Database, organization, project } from "../platform/postgres";

export const insertTestProject = async (database: Database, organizationId?: string) => {
  const id = crypto.randomUUID();

  if (!organizationId) {
    await database.insert(organization).values({ id, name: id, slug: id });
  }

  await database.insert(project).values({
    id,
    organizationId: organizationId ?? id,
    name: id,
    slug: id,
    type: "node",
    color: "blue",
    dsn: id,
  });

  return id;
};
