import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useWebhookUpdate } from "./useWebhookUpdate";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useWebhookUpdate", () => {
  it("should save the webhook and refresh the list and the details", async () => {
    const api = mockFetch({ "PATCH /api/v1/webhooks/w1": { id: "w1" } });
    const { queryClient, result } = renderHookWithProviders(() => useWebhookUpdate("w1"));
    queryClient.setQueryData([{ _id: "webhookFindAll" }], []);
    queryClient.setQueryData([{ _id: "webhookFindOne" }], {});
    await act(() => result.current.mutateAsync({ enabled: false }));
    expect((await api.readCalls()).map((call) => call.body)).toEqual([{ enabled: false }]);
    expect(
      ["webhookFindAll", "webhookFindOne"].map(
        (id) => queryClient.getQueryState([{ _id: id }])?.isInvalidated,
      ),
    ).toEqual([true, true]);
  });

  it.each([
    { errors: "toast" as const, toasts: 1 },
    { errors: "inline" as const, toasts: 0 },
  ])("should show $toasts error toasts when errors are shown as $errors", async (row) => {
    const add = vi.spyOn(toastManager, "add").mockReturnValue("toast");
    mockFetch();
    const { result } = renderHookWithProviders(() => useWebhookUpdate("w1", row.errors));
    await act(() => result.current.mutateAsync({ enabled: false }).catch(() => null));
    expect(add).toHaveBeenCalledTimes(row.toasts);
  });
});
