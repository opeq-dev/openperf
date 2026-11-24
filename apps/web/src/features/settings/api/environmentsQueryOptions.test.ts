import { afterEach, describe, expect, it, vi } from "bun:test";

import { QueryClient } from "@tanstack/react-query";

import { mockFetch } from "@/testing";

import { environmentsQueryOptions } from "./environmentsQueryOptions";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("environmentsQueryOptions", () => {
  it("should ask for the environments seen in the last 30 days", async () => {
    const api = mockFetch({ "GET /api/v1/environments": [] });
    await new QueryClient().query(environmentsQueryOptions());
    const [call] = await api.readCalls();
    const query = new URL(call?.path ?? "", "http://api").searchParams;
    expect(Date.parse(query.get("to") ?? "") - Date.parse(query.get("from") ?? "")).toBe(
      30 * 86_400_000,
    );
  });
});
