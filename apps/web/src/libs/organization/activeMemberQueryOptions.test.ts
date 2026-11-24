import { afterEach, describe, expect, it, vi } from "bun:test";

import { QueryClient } from "@tanstack/react-query";

import { mockFetch } from "@/testing";

import { activeMemberQueryOptions } from "./activeMemberQueryOptions";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("activeMemberQueryOptions", () => {
  it("should load the role of the user in the given organization", async () => {
    const api = mockFetch({
      "GET /api/auth/organization/get-active-member-role": { role: "admin" },
    });
    await expect(new QueryClient().query(activeMemberQueryOptions("o1"))).resolves.toEqual({
      role: "admin",
    });
    expect((await api.readCalls()).map((call) => call.path)).toEqual([
      "/api/auth/organization/get-active-member-role?organizationId=o1",
    ]);
  });
});
