import { describe, expect, it } from "bun:test";

import { runInRequest, runOnClient } from "@/testing";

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

  it("should remember the organization in the browser", () => {
    expect(
      runOnClient(() => {
        apiOrganizationId.write("org-acme");
        return apiOrganizationId.read();
      }),
    ).toBe("org-acme");
  });
});
