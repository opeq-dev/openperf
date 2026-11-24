import { describe, expect, it } from "bun:test";

import { runInRequest } from "@/testing";

import { apiOrganizationId } from "./apiOrganizationId.isomorph";

describe("apiOrganizationId", () => {
  it("should remember the organization for the rest of the request", async () => {
    await expect(
      runInRequest({
        callback: () => {
          apiOrganizationId.write("org-acme");
          return apiOrganizationId.read();
        },
      }),
    ).resolves.toBe("org-acme");
  });

  it("should not leak the organization into another request", async () => {
    await runInRequest({ callback: () => apiOrganizationId.write("org-acme") });
    await expect(runInRequest({ callback: () => apiOrganizationId.read() })).resolves.toBeNull();
  });
});
