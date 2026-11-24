import { afterEach, describe, expect, it, vi } from "bun:test";

import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useAlertRuleSubscription } from "./useAlertRuleSubscription";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useAlertRuleSubscription", () => {
  it.each([
    { subscribed: true, method: "PUT" },
    { subscribed: false, method: "DELETE" },
  ])(
    "should send $method to set the subscription to $subscribed",
    async ({ subscribed, method }) => {
      const route = `${method} /api/v1/alert-rules/r1/subscription`;
      const { readCalls } = mockFetch({ [route]: { subscribed } });
      const { result } = renderHookWithProviders(() => useAlertRuleSubscription());

      await act(() => result.current.mutateAsync({ ruleId: "r1", subscribed }));

      expect((await readCalls()).map(({ method: sent, path }) => `${sent} ${path}`)).toEqual([
        route,
      ]);
    },
  );
});
