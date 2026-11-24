import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useWebhookDelete } from "./useWebhookDelete";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useWebhookDelete", () => {
  it("should delete the webhook and refresh the list", async () => {
    vi.spyOn(toastManager, "add").mockReturnValue("toast");
    const api = mockFetch({ "DELETE /api/v1/webhooks/w1": {} });
    const { queryClient, result } = renderHookWithProviders(() => useWebhookDelete());
    queryClient.setQueryData([{ _id: "webhookFindAll" }], []);
    await act(() => result.current.mutateAsync("w1"));
    expect((await api.readCalls()).map((call) => call.method)).toEqual(["DELETE"]);
    expect(queryClient.getQueryState([{ _id: "webhookFindAll" }])?.isInvalidated).toBe(true);
  });
});
