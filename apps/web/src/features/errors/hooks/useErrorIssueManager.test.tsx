import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";

import type { ErrorGroupIssue } from "@/libs/api";
import { activeMemberQueryOptions } from "@/libs/organization";
import { createTestProviders, mockFetch } from "@/testing";

import { useErrorIssueManager } from "./useErrorIssueManager";

const issue: ErrorGroupIssue = {
  provider: "linear",
  identifier: "ENG-1",
  title: "TypeError: boom",
  url: "https://linear.app/acme/issue/ENG-1",
  createdAt: "2026-11-24T10:00:00.000Z",
};

const organization = {
  organization: { id: "org1", name: "Acme", slug: "acme", createdAt: "2026-01-01T00:00:00.000Z" },
  organizations: [],
  projects: [],
};

interface RenderManagerParams {
  integrations?: { id: string; provider: string }[];
  issue?: ErrorGroupIssue | null;
  role?: "admin" | "member";
  routes?: Record<string, unknown>;
}

const renderManager = async ({
  integrations = [{ id: "i1", provider: "linear" }],
  role = "admin",
  routes = {},
  ...params
}: RenderManagerParams = {}) => {
  mockFetch({ "GET /api/v1/integrations": integrations, ...routes });
  const { queryClient, wrapper } = createTestProviders(organization);
  queryClient.setQueryData(activeMemberQueryOptions("org1").queryKey, { role });
  const rendered = renderHook(
    () => useErrorIssueManager({ id: "e1", issue: params.issue ?? null }),
    { wrapper },
  );
  await waitFor(() => {
    expect(queryClient.isFetching()).toBe(0);
  });

  return rendered;
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useErrorIssueManager", () => {
  it.each<{ canCreate: boolean; canUnlink: boolean; name: string } & RenderManagerParams>([
    { name: "an admin with an issue tracker", canCreate: true, canUnlink: false },
    { name: "a member", role: "member", canCreate: false, canUnlink: false },
    {
      name: "an admin with only a chat integration",
      integrations: [{ id: "i1", provider: "slack" }],
      canCreate: false,
      canUnlink: false,
    },
    { name: "an admin of an error with an issue", issue, canCreate: false, canUnlink: true },
    {
      name: "a member of an error with an issue",
      role: "member",
      issue,
      canCreate: false,
      canUnlink: false,
    },
  ])(
    "should allow creating $canCreate and unlinking $canUnlink for $name",
    async ({ canCreate, canUnlink, ...params }) => {
      const { result } = await renderManager(params);

      expect(result.current).toMatchObject({ canCreate, canUnlink });
    },
  );

  it("should offer to open the created issue in a new tab", async () => {
    const add = vi.spyOn(toastManager, "add");
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    const { result } = await renderManager({
      routes: { "POST /api/v1/errors/e1/issue": issue },
    });

    await act(() =>
      result.current.create.mutateAsync({
        integrationId: "i1",
        teamId: "t1",
        title: "TypeError: boom",
        description: "",
      }),
    );
    render(<button type="button" {...add.mock.lastCall?.[0].actionProps} />);
    fireEvent.click(screen.getByRole("button", { name: "Open" }));

    expect(add.mock.lastCall?.[0].title).toBe("Issue ENG-1 created");
    expect(open.mock.calls).toEqual([[issue.url, "_blank", "noreferrer"]]);
  });

  it("should confirm when the issue is unlinked", async () => {
    const add = vi.spyOn(toastManager, "add");
    const { result } = await renderManager({
      issue,
      routes: { "DELETE /api/v1/errors/e1/issue": { id: "e1" } },
    });

    await act(() => result.current.unlink.mutateAsync());

    expect(add.mock.lastCall?.[0].title).toBe("Issue unlinked");
  });
});
