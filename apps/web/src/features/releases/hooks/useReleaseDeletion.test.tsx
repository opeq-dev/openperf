import { afterEach, describe, expect, it, vi } from "bun:test";

import { act, waitFor } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useReleaseDeletion } from "./useReleaseDeletion";

const release = { id: "rel1", version: "1.4.0" };

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useReleaseDeletion", () => {
  it("should ask to confirm the deletion of the release version", () => {
    const { result } = renderHookWithProviders(() => useReleaseDeletion());

    expect(result.current.getPayload(release)).toMatchObject({
      title: "Delete release 1.4.0?",
      confirmVariant: "danger",
    });
  });

  it("should close the dialog and report the deletion once confirmed", async () => {
    const { readCalls } = mockFetch({ "DELETE /api/v1/releases/rel1": { id: "rel1" } });
    const onDeleted = vi.fn();
    const { result } = renderHookWithProviders(() => useReleaseDeletion({ onDeleted }));
    const close = vi.spyOn(result.current.handle, "close").mockReturnValue();

    act(() => result.current.getPayload(release).onConfirm());

    await waitFor(() => {
      expect(onDeleted).toHaveBeenCalledTimes(1);
    });
    expect(close).toHaveBeenCalledTimes(1);
    expect((await readCalls()).map(({ method, path }) => `${method} ${path}`)).toEqual([
      "DELETE /api/v1/releases/rel1",
    ]);
  });
});
