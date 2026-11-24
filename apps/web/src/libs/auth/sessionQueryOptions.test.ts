import { afterEach, describe, expect, it, vi } from "bun:test";

import { QueryClient } from "@tanstack/react-query";

import { installApiErrorStatus } from "@/libs/api";

import { sessionQueryOptions } from "./sessionQueryOptions";

const originalFetch = globalThis.fetch;

const fetchSession = (response: () => Promise<Response>) => {
  installApiErrorStatus();
  globalThis.fetch = Object.assign(vi.fn(response), { preconnect: originalFetch.preconnect });
  return new QueryClient({ defaultOptions: { queries: { retry: false } } }).query(
    sessionQueryOptions(),
  );
};

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe("sessionQueryOptions", () => {
  it("should resolve to null when there is no session", async () => {
    await expect(fetchSession(() => Promise.resolve(Response.json(null)))).resolves.toBeNull();
  });

  it("should resolve to null when the API rejects the session", async () => {
    await expect(
      fetchSession(() =>
        Promise.resolve(
          Response.json({ code: "UNAUTHORIZED", message: "Unauthorized" }, { status: 401 }),
        ),
      ),
    ).resolves.toBeNull();
  });

  it("should throw when the API fails", async () => {
    await expect(
      fetchSession(() =>
        Promise.resolve(
          Response.json(
            { code: "HTTP_500", message: "Raw", details: null, requestId: "1" },
            { status: 500 },
          ),
        ),
      ),
    ).rejects.toMatchObject({ requestId: "1", status: 500 });
  });

  it("should throw when the API is unreachable", async () => {
    await expect(
      fetchSession(() => Promise.reject(new TypeError("fetch failed"))),
    ).rejects.toBeInstanceOf(TypeError);
  });
});
