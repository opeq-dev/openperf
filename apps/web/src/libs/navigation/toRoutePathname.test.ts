import { describe, expect, it } from "bun:test";

import { toRoutePathname } from "./toRoutePathname";

describe("toRoutePathname", () => {
  it.each([
    {
      name: "a nested page",
      pathname: "/acme/traces/t1",
      expected: "/$organizationSlug/traces/t1",
    },
    { name: "the organization root", pathname: "/acme", expected: "/$organizationSlug" },
  ])("should replace the organization slug of $name", ({ pathname, expected }) => {
    expect(toRoutePathname(pathname)).toBe(expected);
  });
});
