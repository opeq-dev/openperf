import { afterEach, describe, expect, it, vi } from "bun:test";

import { QueryClient } from "@tanstack/react-query";

import { mockFetch } from "@/testing";

import { invitationQueryOptions } from "./invitationQueryOptions";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("invitationQueryOptions", () => {
  it("should load the invitation by its id", async () => {
    const api = mockFetch({ "GET /api/auth/organization/get-invitation": { id: "i1" } });
    expect((await new QueryClient().query(invitationQueryOptions("i1"))).id).toBe("i1");
    expect((await api.readCalls()).map((call) => call.path)).toEqual([
      "/api/auth/organization/get-invitation?id=i1",
    ]);
  });

  it("should fail when the invitation cannot be found", async () => {
    mockFetch({
      "GET /api/auth/organization/get-invitation": Response.json(
        { code: "INVITATION_NOT_FOUND" },
        { status: 400 },
      ),
    });
    await expect(new QueryClient().query(invitationQueryOptions("i1"))).rejects.toMatchObject({
      code: "INVITATION_NOT_FOUND",
    });
  });
});
