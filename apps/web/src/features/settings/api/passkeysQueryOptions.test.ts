import { afterEach, describe, expect, it, vi } from "bun:test";

import { QueryClient } from "@tanstack/react-query";

import { mockFetch } from "@/testing";

import { passkeysQueryOptions } from "./passkeysQueryOptions";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("passkeysQueryOptions", () => {
  it("should list the newest passkey first", async () => {
    mockFetch({
      "GET /api/auth/passkey/list-user-passkeys": [
        { id: "old", createdAt: "2026-01-01T00:00:00.000Z" },
        { id: "new", createdAt: "2026-03-01T00:00:00.000Z" },
        { id: "mid", createdAt: "2026-02-01T00:00:00.000Z" },
      ],
    });
    const passkeys = await new QueryClient().query(passkeysQueryOptions());
    expect(passkeys.map((passkey) => passkey.id)).toEqual(["new", "mid", "old"]);
  });
});
