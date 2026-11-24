import { afterEach, describe, expect, it, vi } from "bun:test";

import { QueryClient } from "@tanstack/react-query";

import { mockFetch } from "@/testing";

import { oauthClientQueryOptions } from "./oauthClientQueryOptions";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("oauthClientQueryOptions", () => {
  it("should load the public details of the client", async () => {
    const api = mockFetch({ "GET /api/auth/oauth2/public-client": { client_name: "Claude" } });
    expect((await new QueryClient().query(oauthClientQueryOptions("cli"))).client_name).toBe(
      "Claude",
    );
    expect((await api.readCalls()).map((call) => call.path)).toEqual([
      "/api/auth/oauth2/public-client?client_id=cli",
    ]);
  });
});
