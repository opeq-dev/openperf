import { describe, expect, it } from "bun:test";

import { rejectOrganizationInput } from "./reject-organization-input";

describe("rejectOrganizationInput", () => {
  it.each([{ logo: "https://tracker.test/pixel.gif" }, { logo: null }])(
    "should reject an organization that sets the logo to $logo",
    (organization) => {
      expect(() => rejectOrganizationInput({ organization })).toThrow(
        "Upload the logo through /api/v1/organizations/logo",
      );
    },
  );

  it.each(["invite", "oauth", "onboarding", "organizations", "sign-in"])(
    "should reject the reserved slug %s",
    async (slug) => {
      await expect(
        Promise.try(() => rejectOrganizationInput({ organization: { slug } })),
      ).rejects.toMatchObject({
        body: { code: "ORGANIZATION_SLUG_RESERVED" },
      });
    },
  );

  it.each([{}, { slug: "acme" }, { slug: null }])(
    "should allow an organization with $slug",
    async (organization) => {
      await expect(rejectOrganizationInput({ organization })).resolves.toBeUndefined();
    },
  );
});
