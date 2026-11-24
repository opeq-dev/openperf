import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useWebhookSendTest } from "./useWebhookSendTest";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useWebhookSendTest", () => {
  it("should queue a test event and refresh the deliveries", async () => {
    const add = vi.spyOn(toastManager, "add").mockReturnValue("toast");
    const api = mockFetch({ "POST /api/v1/webhooks/w1/test": {} });
    const { queryClient, result } = renderHookWithProviders(() => useWebhookSendTest());
    queryClient.setQueryData([{ _id: "webhookFindDeliveries" }], []);
    await act(() => result.current.mutateAsync("w1"));
    expect((await api.readCalls()).map((call) => call.method)).toEqual(["POST"]);
    expect(add).toHaveBeenCalledWith(expect.objectContaining({ id: "webhook-test:w1" }));
    expect(queryClient.getQueryState([{ _id: "webhookFindDeliveries" }])?.isInvalidated).toBe(true);
  });
});
