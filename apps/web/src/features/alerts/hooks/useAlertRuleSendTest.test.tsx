import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useAlertRuleSendTest } from "./useAlertRuleSendTest";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useAlertRuleSendTest", () => {
  it("should queue a test notification for the alert", async () => {
    const { readCalls } = mockFetch({ "POST /api/v1/alert-rules/r1/test": { queued: true } });
    const add = vi.spyOn(toastManager, "add");
    const { result } = renderHookWithProviders(() => useAlertRuleSendTest());

    await act(() => result.current.mutateAsync("r1"));

    expect((await readCalls()).map(({ method, path }) => `${method} ${path}`)).toEqual([
      "POST /api/v1/alert-rules/r1/test",
    ]);
    expect(add.mock.lastCall?.[0]).toMatchObject({
      id: "alert-rule-test:r1",
      title: "Test notification queued",
    });
  });
});
