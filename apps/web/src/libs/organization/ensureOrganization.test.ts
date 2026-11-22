import { QueryClient } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";

import { apiOrganizationId } from "@/functions/isomorphic";
import type { Organization, Session } from "@/libs/api";
import { sessionQueryKey } from "@/libs/auth";

import { ensureOrganization } from "./ensureOrganization";

const session = {
  session: {
    id: "s1",
    expiresAt: "2026-10-13T00:00:00.000Z",
    token: "token",
    createdAt: "2026-10-12T00:00:00.000Z",
    updatedAt: "2026-10-12T00:00:00.000Z",
    userId: "u1",
  } satisfies Session,
};

const buildOrganization = (slug: string): Organization => ({
  id: `org-${slug}`,
  name: slug,
  slug,
  createdAt: "2026-10-12T00:00:00.000Z",
});

const answerWith = (queryClient: QueryClient, ...lists: Organization[][]) =>
  lists.reduce((spy, list) => spy.mockResolvedValueOnce(list), vi.spyOn(queryClient, "query"));

const trackOrganizationId = (previous: null | string) => ({
  read: vi.spyOn(apiOrganizationId, "read").mockReturnValue(previous),
  write: vi.spyOn(apiOrganizationId, "write").mockReturnValue(undefined),
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("ensureOrganization", () => {
  it("should skip resolving when there is no session", async () => {
    const queryClient = new QueryClient();
    const query = vi.spyOn(queryClient, "query");
    await expect(
      ensureOrganization({ queryClient, session: null, organizationSlug: "acme", preload: false }),
    ).resolves.toEqual({ activeOrganizationId: null });
    expect(query).not.toHaveBeenCalled();
  });

  it("should send a user without organizations to onboarding", async () => {
    const queryClient = new QueryClient();
    answerWith(queryClient, []);
    await expect(
      ensureOrganization({ queryClient, session, organizationSlug: "acme", preload: true }),
    ).rejects.toMatchObject({ options: { to: "/onboarding" } });
  });

  it("should refetch the list before giving up on an unknown slug", async () => {
    const queryClient = new QueryClient();
    const query = answerWith(
      queryClient,
      [buildOrganization("acme")],
      [buildOrganization("acme"), buildOrganization("fresh")],
    );
    await expect(
      ensureOrganization({ queryClient, session, organizationSlug: "fresh", preload: true }),
    ).resolves.toEqual({ activeOrganizationId: "org-fresh" });
    expect(query).toHaveBeenCalledTimes(2);
  });

  it("should show not found when the slug is not one of their organizations", async () => {
    const queryClient = new QueryClient();
    answerWith(queryClient, [buildOrganization("acme")], [buildOrganization("acme")]);
    await expect(
      ensureOrganization({ queryClient, session, organizationSlug: "other", preload: true }),
    ).rejects.toMatchObject({ isNotFound: true });
  });

  it("should leave the active organization alone while preloading", async () => {
    const queryClient = new QueryClient();
    answerWith(queryClient, [buildOrganization("acme")]);
    const organizationId = trackOrganizationId("org-other");
    await ensureOrganization({ queryClient, session, organizationSlug: "acme", preload: true });
    expect(organizationId.write).not.toHaveBeenCalled();
  });

  it("should drop organization data but keep the session when switching organizations", async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(sessionQueryKey, session);
    queryClient.setQueryData([{ _id: "getOrganizationList" }], []);
    queryClient.setQueryData([{ _id: "errorFindAll" }], []);
    answerWith(queryClient, [buildOrganization("acme")]);
    const organizationId = trackOrganizationId("org-other");
    await ensureOrganization({ queryClient, session, organizationSlug: "acme", preload: false });
    expect(
      queryClient
        .getQueryCache()
        .getAll()
        .map((query) => query.queryKey),
    ).toEqual([sessionQueryKey, [{ _id: "getOrganizationList" }]]);
    expect(organizationId.write).toHaveBeenCalledWith("org-acme");
  });

  it("should keep cached data when the organization stays the same", async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData([{ _id: "errorFindAll" }], []);
    answerWith(queryClient, [buildOrganization("acme")]);
    trackOrganizationId("org-acme");
    await ensureOrganization({ queryClient, session, organizationSlug: "acme", preload: false });
    expect(queryClient.getQueryData([{ _id: "errorFindAll" }])).toEqual([]);
  });
});
