import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act, waitFor } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useApiTokenRevocation } from "./useApiTokenRevocation";

afterEach(() => {
  vi.restoreAllMocks();
});

const renderRevocation = () => {
  vi.spyOn(toastManager, "add").mockReturnValue("toast");
  const rendered = renderHookWithProviders(() => useApiTokenRevocation());
  const close = vi.spyOn(rendered.result.current.handle, "close").mockReturnValue(undefined);
  rendered.queryClient.setQueryData([{ _id: "apiTokenFindAll" }], []);
  return { ...rendered, close };
};

describe("useApiTokenRevocation", () => {
  it("should revoke the token, refresh the list and close the dialog once confirmed", async () => {
    const api = mockFetch({ "DELETE /api/v1/api-tokens/t1": {} });
    const { close, queryClient, result } = renderRevocation();
    act(() => result.current.getPayload({ id: "t1", name: "CI" }).onConfirm?.());
    await waitFor(() => expect(close).toHaveBeenCalled());
    expect((await api.readCalls()).map((call) => call.method)).toEqual(["DELETE"]);
    expect(queryClient.getQueryState([{ _id: "apiTokenFindAll" }])?.isInvalidated).toBe(true);
  });

  it("should keep the dialog open when the revocation fails", async () => {
    mockFetch();
    const { close, result } = renderRevocation();
    act(() => result.current.getPayload({ id: "t1", name: "CI" }).onConfirm?.());
    await waitFor(() => expect(result.current.pending).toBe(false));
    expect(close).not.toHaveBeenCalled();
  });
});
