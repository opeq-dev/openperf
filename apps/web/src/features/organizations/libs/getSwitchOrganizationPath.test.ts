import { describe, expect, it } from "vite-plus/test";

import { getSwitchOrganizationPath } from "./getSwitchOrganizationPath";

describe("getSwitchOrganizationPath", () => {
  it.each([
    {
      routeId: "/$organizationSlug/_app/errors/$id",
      pathname: "/acme/errors/e1",
      expected: "/beta/errors",
    },
    {
      routeId: "/$organizationSlug/_app/errors/",
      pathname: "/acme/errors",
      expected: "/beta/errors",
    },
    {
      routeId: undefined,
      pathname: "/acme/settings/organization/general",
      expected: "/beta/settings/organization/general",
    },
  ])("should send $pathname on $routeId to $expected", ({ routeId, pathname, expected }) => {
    expect(getSwitchOrganizationPath({ organizationSlug: "beta", routeId, pathname })).toBe(
      expected,
    );
  });
});
