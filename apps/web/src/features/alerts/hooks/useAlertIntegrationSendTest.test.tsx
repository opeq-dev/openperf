import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import type { IntegrationTestResult } from "@/libs/api";
import { mockFetch, renderHookWithProviders } from "@/testing";

import { useAlertIntegrationSendTest } from "./useAlertIntegrationSendTest";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useAlertIntegrationSendTest", () => {
  it.each<{ result: IntegrationTestResult; toast: Record<string, string> }>([
    {
      result: { delivered: true, error: null },
      toast: { title: "Test message sent", description: "Check the channel for the message." },
    },
    {
      result: { delivered: false, error: "channel_not_found" },
      toast: { title: "Test message failed", description: "channel_not_found", type: "danger" },
    },
    {
      result: { delivered: false, error: null },
      toast: {
        title: "Test message failed",
        description: "The channel did not accept the message.",
        type: "danger",
      },
    },
  ])("should show $toast.title when the channel reports $result", async ({ result, toast }) => {
    mockFetch({ "POST /api/v1/integrations/i1/test": result });
    const add = vi.spyOn(toastManager, "add");
    const hook = renderHookWithProviders(() => useAlertIntegrationSendTest());

    await act(() => hook.result.current.mutateAsync("i1"));

    expect(add.mock.lastCall?.[0]).toEqual({ id: "alert-integration-test:i1", ...toast });
  });
});
