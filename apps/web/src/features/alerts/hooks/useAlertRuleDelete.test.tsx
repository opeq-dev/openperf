import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useAlertRuleDelete } from "./useAlertRuleDelete";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useAlertRuleDelete", () => {
  it("should delete the alert and confirm it", async () => {
    const { readCalls } = mockFetch({ "DELETE /api/v1/alert-rules/r1": { id: "r1" } });
    const add = vi.spyOn(toastManager, "add");
    const { result } = renderHookWithProviders(() => useAlertRuleDelete());

    await act(() => result.current.mutateAsync("r1"));

    expect((await readCalls()).map(({ method, path }) => `${method} ${path}`)).toEqual([
      "DELETE /api/v1/alert-rules/r1",
    ]);
    expect(add.mock.lastCall?.[0].title).toBe("Alert deleted");
  });
});
