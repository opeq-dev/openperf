import { afterEach, describe, expect, it, vi } from "bun:test";

import { act } from "@testing-library/react";

import { apiOrganizationId } from "@/functions/isomorphic";
import { sessionQueryKey } from "@/libs/auth";
import { mockFetch, renderHookInRouter } from "@/testing";

import { useOrganizationCreate } from "./useOrganizationCreate";

afterEach(() => {
  vi.restoreAllMocks();
});

const routes = {
  "POST /api/auth/update-user": { status: true },
  "POST /api/auth/organization/create": { id: "o2", slug: "beta" },
  "POST /api/auth/organization/set-active": { id: "o2" },
};

const renderCreate = () =>
  renderHookInRouter({
    path: "onboarding",
    url: "/acme/onboarding",
    useHook: () => useOrganizationCreate(),
  });

describe("useOrganizationCreate", () => {
  it.each([
    {
      userName: "Ada",
      expected: [
        "/api/auth/update-user",
        "/api/auth/organization/create",
        "/api/auth/organization/set-active",
      ],
    },
    {
      userName: undefined,
      expected: ["/api/auth/organization/create", "/api/auth/organization/set-active"],
    },
  ])(
    "should create and activate the organization when the user name is $userName",
    async ({ userName, expected }) => {
      const write = vi.spyOn(apiOrganizationId, "write").mockReturnValue(undefined);
      const api = mockFetch(routes);
      const { result } = await renderCreate();
      await act(() => result.current?.mutateAsync({ name: "Beta", slug: "beta", userName }));
      expect((await api.readCalls()).map((call) => call.path)).toEqual([...expected]);
      expect(write).toHaveBeenCalledWith("o2");
    },
  );

  it("should reload the organizations, the session and the route data", async () => {
    vi.spyOn(apiOrganizationId, "write").mockReturnValue(undefined);
    mockFetch(routes);
    const organizations = vi.fn(() => Promise.resolve([]));
    const session = vi.fn(() => Promise.resolve({ user: {} }));
    const { queryClient, result, router } = await renderCreate();
    const invalidate = vi.spyOn(router, "invalidate");
    await queryClient.query({ queryKey: [{ _id: "getOrganizationList" }], queryFn: organizations });
    await queryClient.query({ queryKey: sessionQueryKey, queryFn: session });
    await act(() => result.current?.mutateAsync({ name: "Beta", slug: "beta" }));
    expect([organizations, session].map((query) => query.mock.calls.length)).toEqual([2, 2]);
    expect(invalidate).toHaveBeenCalled();
  });
});
