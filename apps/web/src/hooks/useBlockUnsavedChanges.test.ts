import { describe, expect, it, vi } from "bun:test";

import { act, waitFor } from "@testing-library/react";

import { renderHookInRouter } from "@/testing";

import { useBlockUnsavedChanges } from "./useBlockUnsavedChanges";

const renderOnSettings = async (dirty: boolean) => {
  const shake = vi.fn<() => void>();
  const { router } = await renderHookInRouter({
    path: "settings/$tab",
    url: "/acme/settings/general",
    useHook: () => useBlockUnsavedChanges({ dirty, shake, shakes: 0 }),
  });
  act(() => {
    router.history.push("/acme/settings/members");
  });
  return { router, shake };
};

describe("useBlockUnsavedChanges", () => {
  it("should keep the user on the page and shake the bar while changes are unsaved", async () => {
    const { router, shake } = await renderOnSettings(true);
    await waitFor(() => expect(shake).toHaveBeenCalledTimes(1));
    expect(router.state.location.pathname).toBe("/acme/settings/general");
  });

  it("should let the user leave once the changes are saved", async () => {
    const { router, shake } = await renderOnSettings(false);
    await waitFor(() => expect(router.state.location.pathname).toBe("/acme/settings/members"));
    expect(shake).not.toHaveBeenCalled();
  });
});
