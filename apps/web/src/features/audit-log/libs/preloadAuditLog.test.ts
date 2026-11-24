import { afterEach, describe, expect, it, vi } from "bun:test";

import { QueryClient } from "@tanstack/react-query";

import { mockFetch } from "@/testing";

import { preloadAuditLog } from "./preloadAuditLog";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("preloadAuditLog", () => {
  it("should load the first page of the chosen range and return the time it is measured from", async () => {
    const api = mockFetch({ "GET /api/v1/audit-log/events": { items: [], nextCursor: null } });
    const { now } = await preloadAuditLog({
      context: { activeOrganizationId: "o1", queryClient: new QueryClient() },
      search: { range: "7d", source: "api" },
    });
    const [call] = await api.readCalls();
    const query = new URL(call?.path ?? "", "http://api").searchParams;
    expect(query.get("from")).toBe(new Date(now - 7 * 86_400_000).toISOString());
    expect(query.get("limit")).toBe("50");
    expect(query.getAll("source")).toEqual(["api"]);
  });
});
