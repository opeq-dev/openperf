import { afterAll, describe, expect, it } from "bun:test";

import { createIsolatedDatabase } from "../../testing";
import { createDatabase } from "./database";
import { runPostgresMigrations } from "./run-postgres-migrations";
import { organization } from "./schemas";

const { url, drop } = await createIsolatedDatabase();
const { client, database } = createDatabase({ url });

afterAll(async () => {
  await client.close();
  await drop();
});

describe("runPostgresMigrations", () => {
  it("should create the schema and leave it untouched when run again", async () => {
    await runPostgresMigrations(database);
    await database.insert(organization).values({ id: "o1", name: "Acme", slug: "acme" });
    await runPostgresMigrations(database);

    expect(await database.select({ id: organization.id }).from(organization)).toEqual([
      { id: "o1" },
    ]);
  });
});
