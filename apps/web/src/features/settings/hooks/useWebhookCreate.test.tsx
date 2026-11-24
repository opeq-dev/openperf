import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useWebhookCreate } from "./useWebhookCreate";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useWebhookCreate", () => {
  it("should create the webhook, confirm its url and refresh the list", async () => {
    const add = vi.spyOn(toastManager, "add").mockReturnValue("toast");
    const body = { url: "https://hooks.acme.dev", events: ["error.created" as const] };
    const api = mockFetch({ "POST /api/v1/webhooks": { id: "w1", ...body } });
    const { queryClient, result } = renderHookWithProviders(() => useWebhookCreate());
    queryClient.setQueryData([{ _id: "webhookFindAll" }], []);
    await act(() => result.current.mutateAsync(body));
    expect((await api.readCalls()).map((call) => call.body)).toEqual([body]);
    expect(add).toHaveBeenCalledWith(
      expect.objectContaining({ description: "https://hooks.acme.dev" }),
    );
    expect(queryClient.getQueryState([{ _id: "webhookFindAll" }])?.isInvalidated).toBe(true);
  });
});
