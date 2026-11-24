import { afterEach, describe, expect, it, vi } from "bun:test";

import { QueryClient } from "@tanstack/react-query";

import { mockFetch } from "@/testing";

import { userInvitationsQueryOptions } from "./userInvitationsQueryOptions";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("userInvitationsQueryOptions", () => {
  it("should keep only the invitations still waiting for an answer", async () => {
    mockFetch({
      "GET /api/auth/organization/list-user-invitations": [
        { id: "i1", status: "pending" },
        { id: "i2", status: "rejected" },
      ],
    });
    const invitations = await new QueryClient().query(userInvitationsQueryOptions());
    expect(invitations.map((invitation) => invitation.id)).toEqual(["i1"]);
  });
});
