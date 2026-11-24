import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useAlertRuleCreate } from "./useAlertRuleCreate";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useAlertRuleCreate", () => {
  it("should create the alert and confirm it by name", async () => {
    const body = { projectId: "p1", name: "New errors", kind: "new_issue" } as const;
    const { readCalls } = mockFetch({ "POST /api/v1/alert-rules": { id: "r1", ...body } });
    const add = vi.spyOn(toastManager, "add");
    const { result } = renderHookWithProviders(() => useAlertRuleCreate());

    await act(() => result.current.mutateAsync(body));

    expect(await readCalls()).toEqual([{ method: "POST", path: "/api/v1/alert-rules", body }]);
    expect(add.mock.lastCall?.[0]).toEqual({ title: "Alert created", description: "New errors" });
  });
});
