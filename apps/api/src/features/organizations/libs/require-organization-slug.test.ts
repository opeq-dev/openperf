import { afterAll, describe, expect, it, vi } from "bun:test";

import { createDatabase } from "@openperf/server/postgres";

import type { findOrganizationSlug } from "./find-organization-slug";
import { requireOrganizationSlug } from "./require-organization-slug";

const { client, database } = createDatabase({ url: "postgresql://test:test@127.0.0.1:1/test" });

afterAll(() => client.close());

describe("requireOrganizationSlug", () => {
  it("should return the slug when the organization exists", async () => {
    const findSlug = vi.fn<typeof findOrganizationSlug>(() => Promise.resolve("acme"));

    expect(await requireOrganizationSlug({ database, findSlug, organizationId: "org-1" })).toBe(
      "acme",
    );
    expect(findSlug).toHaveBeenCalledWith({ database, organizationId: "org-1" });
  });

  it("should throw ORGANIZATION_REQUIRED when the organization is missing", async () => {
    const findSlug = vi.fn<typeof findOrganizationSlug>(() => Promise.resolve(null));

    await expect(
      requireOrganizationSlug({ database, findSlug, organizationId: "org-1" }),
    ).rejects.toMatchObject({ response: { code: "ORGANIZATION_REQUIRED" } });
  });
});
