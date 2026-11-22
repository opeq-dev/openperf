import { describe, expect, it } from "vite-plus/test";

import { isAppHref } from "./isAppHref";

describe("isAppHref", () => {
  it.each([
    "/acme",
    "/acme/",
    "/acme?project=example",
    "/acme/logs?query=error&from=1h",
    "/acme/traces/trace-id#span-id",
    "/acme/errors/group-id/occurrences",
    "/acme/releases/release-id",
    "/acme/performance/backend/transactions?project=example",
    "/acme/performance/frontend/pageloads",
  ])("should allow returning to an app page with its filters and fragment for %s", (href) => {
    expect(isAppHref(href, "acme")).toBe(true);
  });

  it.each([
    "/acme/settings",
    "/acme/settings/account/profile",
    "/acme/settings/organization/projects/project-id",
    "/other/logs",
    "/acme-other/logs",
    "/organizations/new",
    "/invite/invitation-id",
    "/acme/logs-other",
    "https://example.com/acme/logs",
    "//example.com/acme/logs",
    "",
    null,
    { href: "/acme/logs" },
  ])("should reject a stored destination outside the organization's app for %j", (href) => {
    expect(isAppHref(href, "acme")).toBe(false);
  });
});
