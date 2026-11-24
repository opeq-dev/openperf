import { afterEach, describe, expect, it, vi } from "bun:test";

import { QueryClient } from "@tanstack/react-query";

import { mockFetch } from "@/testing";

import { membersQueryOptions } from "./membersQueryOptions";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("membersQueryOptions", () => {
  it("should list every member of the organization", async () => {
    const api = mockFetch({
      "GET /api/auth/organization/list-members": { members: [{ id: "m1" }], total: 1 },
    });
    const members = await new QueryClient().query(membersQueryOptions("o1"));
    expect(members.map((member) => member.id)).toEqual(["m1"]);
    expect((await api.readCalls()).map((call) => call.path)).toEqual([
      "/api/auth/organization/list-members?organizationId=o1&limit=1000",
    ]);
  });
});
