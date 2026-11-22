import { type Database, organization, project } from "../platform/postgres";

export const insertTestProject = async (database: Database) => {
  const id = crypto.randomUUID();

  await database.insert(organization).values({ id, name: id, slug: id });
  await database
    .insert(project)
    .values({ id, organizationId: id, name: id, slug: id, type: "node", color: "blue", dsn: id });

  return id;
};
