import { afterEach, describe, expect, it, vi } from "bun:test";

import { QueryClient } from "@tanstack/react-query";

import { mockFetch, runInRequest } from "@/testing";

import { oauthPreloginClientQueryOptions } from "./oauthPreloginClientQueryOptions";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("oauthPreloginClientQueryOptions", () => {
  it("should load the client with the signed authorization request", async () => {
    const api = mockFetch({
      "POST /api/auth/oauth2/public-client-prelogin": { client_name: "Claude" },
    });
    await runInRequest({
      url: "http://app.test/oauth/sign-in?client_id=cli&sig=abc",
      callback: () => new QueryClient().query(oauthPreloginClientQueryOptions("cli")),
    });
    expect((await api.readCalls()).map((call) => call.body)).toEqual([
      { client_id: "cli", oauth_query: "client_id=cli&sig=abc" },
    ]);
  });
});
