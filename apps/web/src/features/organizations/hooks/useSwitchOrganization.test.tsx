import { afterEach, describe, expect, it, vi } from "vite-plus/test";

import { renderHookInRouter } from "@/testing";

import { useSwitchOrganization } from "./useSwitchOrganization";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useSwitchOrganization", () => {
  it("should reload the app on the list page of the other organization", async () => {
    const replace = vi.spyOn(window.location, "replace").mockImplementation(() => undefined);
    const { result, router } = await renderHookInRouter({
      path: "traces/$traceId",
      url: "/acme/traces/t1",
      useHook: () => useSwitchOrganization(),
    });
    result.current?.("beta");
    expect(replace.mock.calls.map(([url]) => String(url))).toEqual(["/beta/traces"]);
    expect(router.state.location.pathname).toBe("/acme/traces/t1");
  });
});
