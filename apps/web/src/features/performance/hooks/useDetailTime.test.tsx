import { describe, expect, it } from "bun:test";

import { act, waitFor } from "@testing-library/react";

import { renderHookInRouter } from "@/testing";

import { useDetailTime } from "./useDetailTime";

const renderDetailTime = () =>
  renderHookInRouter({
    path: "performance/backend/transaction",
    url: "/acme/performance/backend/transaction?name=checkout",
    useHook: () => useDetailTime({}),
  });

describe("useDetailTime", () => {
  it("should keep a picked range in the page search", async () => {
    const { result, router } = await renderDetailTime();

    act(() => result.current?.onRangeChange("24h"));

    await waitFor(() => {
      expect(router.state.location.search).toEqual({ name: "checkout", window: "24h" });
    });
  });

  it("should keep a custom range as a single window", async () => {
    const { result, router } = await renderDetailTime();

    act(() =>
      result.current?.onCustomChange({
        from: "2026-11-01T00:00:00.000Z",
        to: "2026-11-02T00:00:00.000Z",
      }),
    );

    await waitFor(() => {
      expect(router.state.location.search).toEqual({
        name: "checkout",
        window: "2026-11-01T00:00:00.000Z..2026-11-02T00:00:00.000Z",
      });
    });
  });
});
