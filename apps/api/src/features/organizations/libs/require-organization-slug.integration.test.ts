import { afterAll, describe, expect, it } from "bun:test";

import { organization } from "@openperf/server/postgres";
import { createTestDatabase } from "@openperf/server/testing";

import { TEST_API_DATABASE_URL } from "../../../testing";
import { requireOrganizationSlug } from "./require-organization-slug";

const { client, database } = createTestDatabase(TEST_API_DATABASE_URL);

afterAll(async () => {
  await client.close();
});

describe("requireOrganizationSlug", () => {
  it("should return the slug when the organization exists", async () => {
    const organizationId = crypto.randomUUID();
    const slug = `org-${organizationId}`;
    await database.insert(organization).values({ id: organizationId, name: "Acme", slug });

    expect(await requireOrganizationSlug({ database, organizationId })).toBe(slug);
  });

  it("should throw ORGANIZATION_REQUIRED when the organization is missing", async () => {
    await expect(
      requireOrganizationSlug({ database, organizationId: crypto.randomUUID() }),
    ).rejects.toMatchObject({ response: { code: "ORGANIZATION_REQUIRED" } });
  });
});
