import { afterEach, describe, expect, it, vi } from "bun:test";

import { QueryClient } from "@tanstack/react-query";

import { mockFetch } from "@/testing";

import { invitationsQueryOptions } from "./invitationsQueryOptions";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("invitationsQueryOptions", () => {
  it("should keep only the pending invitations of the organization", async () => {
    const api = mockFetch({
      "GET /api/auth/organization/list-invitations": [
        { id: "i1", status: "pending" },
        { id: "i2", status: "accepted" },
        { id: "i3", status: "canceled" },
      ],
    });
    const invitations = await new QueryClient().query(invitationsQueryOptions("o1"));
    expect(invitations.map((invitation) => invitation.id)).toEqual(["i1"]);
    expect((await api.readCalls()).map((call) => call.path)).toEqual([
      "/api/auth/organization/list-invitations?organizationId=o1",
    ]);
  });
});
