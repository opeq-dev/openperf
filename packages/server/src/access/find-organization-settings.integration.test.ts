import { afterAll, describe, expect, it } from "bun:test";

import { organizationSetting } from "../platform/postgres";
import { createTestDatabase, insertTestProject } from "../testing";
import { findOrganizationSettings } from "./find-organization-settings";

const { client, database } = createTestDatabase();

afterAll(() => client.close());

describe("findOrganizationSettings", () => {
  it("should return the stored settings of the organization", async () => {
    const organizationId = await insertTestProject(database);
    await database.insert(organizationSetting).values({ organizationId, mcpEnabled: true });

    expect(await findOrganizationSettings({ database, organizationId })).toEqual({
      mcpEnabled: true,
    });
  });

  it("should fall back to the defaults when the organization has no settings", async () => {
    const organizationId = await insertTestProject(database);

    expect(await findOrganizationSettings({ database, organizationId })).toEqual({
      mcpEnabled: false,
    });
  });
});
