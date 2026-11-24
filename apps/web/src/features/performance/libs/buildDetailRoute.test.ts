import { afterEach, describe, expect, it, setSystemTime, vi } from "bun:test";

import { setupI18n } from "@lingui/core";
import type { QueryClient } from "@tanstack/react-query";

import { sessionQueryKey } from "@/libs/auth";
import { entitySearchSchema } from "@/libs/page-query";
import { createQueryClient } from "@/libs/react-query";

import { buildDetailRoute } from "./buildDetailRoute";

const notFound = { code: "HTTP_404", message: "Not found", details: null, requestId: "1" };

const createSignedInClient = (session: unknown = { session: { id: "s1" } }) => {
  const queryClient = createQueryClient(setupI18n({ locale: "en", messages: { en: {} } }));
  queryClient.setQueryData(sessionQueryKey, session);
  return queryClient;
};

const deps = {
  projectIds: ["p1"],
  window: "2026-11-01T00:00:00.000Z..2026-11-02T00:00:00.000Z",
};

afterEach(() => {
  setSystemTime();
});

describe("buildDetailRoute", () => {
  it("should load the entity for the selected window and keep the moment it resolved", async () => {
    setSystemTime(new Date("2026-11-24T10:00:00.000Z"));
    const load = vi.fn<(queryClient: QueryClient, query: unknown) => Promise<void>>(() =>
      Promise.resolve(),
    );
    const queryClient = createSignedInClient();
    const route = buildDetailRoute({ load, schema: entitySearchSchema });

    const loaded = await route.loader({ cause: "enter", context: { queryClient }, deps });

    expect(loaded).toEqual({ now: Date.parse("2026-11-24T10:00:00.000Z") });
    expect(load.mock.calls).toEqual([
      [queryClient, { ...deps, from: "2026-11-01T00:00:00.000Z", to: "2026-11-02T00:00:00.000Z" }],
    ]);
  });

  it("should skip loading without a session", async () => {
    const load = vi.fn(() => Promise.resolve());
    const route = buildDetailRoute({ load, schema: entitySearchSchema });

    const loaded = await route.loader({
      cause: "enter",
      context: { queryClient: createSignedInClient(null) },
      deps,
    });

    expect(loaded).toBeUndefined();
    expect(load).not.toHaveBeenCalled();
  });

  it("should keep the open page when the entity disappears on a refresh", async () => {
    const route = buildDetailRoute({
      load: () => Promise.reject(notFound),
      schema: entitySearchSchema,
    });

    const loaded = await route.loader({
      cause: "stay",
      context: { queryClient: createSignedInClient() },
      deps,
    });

    expect(loaded).toHaveProperty("now");
  });

  it("should fail when the entity is missing on entering the page", async () => {
    const route = buildDetailRoute({
      load: () => Promise.reject(notFound),
      schema: entitySearchSchema,
    });

    await expect(
      route.loader({ cause: "enter", context: { queryClient: createSignedInClient() }, deps }),
    ).rejects.toBe(notFound);
  });
});
