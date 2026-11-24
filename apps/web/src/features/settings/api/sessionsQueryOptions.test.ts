import { afterEach, describe, expect, it, vi } from "bun:test";

import { QueryClient } from "@tanstack/react-query";

import { mockFetch } from "@/testing";

import { sessionsQueryOptions } from "./sessionsQueryOptions";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("sessionsQueryOptions", () => {
  it("should list the most recently active session first", async () => {
    mockFetch({
      "GET /api/auth/list-sessions": [
        { token: "old", updatedAt: "2026-01-01T00:00:00.000Z" },
        { token: "new", updatedAt: "2026-03-01T00:00:00.000Z" },
        { token: "mid", updatedAt: "2026-02-01T00:00:00.000Z" },
      ],
    });
    const sessions = await new QueryClient().query(sessionsQueryOptions());
    expect(sessions.map((session) => session.token)).toEqual(["new", "mid", "old"]);
  });
});
