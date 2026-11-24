import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { waitFor } from "@testing-library/react";

import { renderHookAtRoute } from "@/testing";

import { useConnectResultToast } from "./useConnectResultToast";

afterEach(() => {
  vi.restoreAllMocks();
});

const renderToast = (search: string) =>
  renderHookAtRoute({
    path: "/$organizationSlug/settings/organization/integrations/$integration",
    url: `/acme/settings/organization/integrations/slack${search}`,
    useHook: () =>
      useConnectResultToast({ title: "Slack connected", description: "Pick a channel" }),
  });

describe("useConnectResultToast", () => {
  it("should confirm the connection and clear the result from the url", async () => {
    const add = vi.spyOn(toastManager, "add").mockReturnValue("toast");
    const { router } = await renderToast("?connected=true");
    await waitFor(() => expect(router.state.location.searchStr).toBe(""));
    expect(add.mock.calls).toEqual([
      [{ id: "integration-connect", title: "Slack connected", description: "Pick a channel" }],
    ]);
  });

  it("should explain a failed connection and clear the result from the url", async () => {
    const add = vi.spyOn(toastManager, "add").mockReturnValue("toast");
    const { router } = await renderToast("?error=expired");
    await waitFor(() => expect(router.state.location.searchStr).toBe(""));
    expect(add).toHaveBeenCalledWith(
      expect.objectContaining({ id: "integration-connect", type: "danger" }),
    );
  });

  it("should do nothing without a connection result", async () => {
    const add = vi.spyOn(toastManager, "add").mockReturnValue("toast");
    const { router } = await renderToast("?tab=settings");
    expect(add).not.toHaveBeenCalled();
    expect(router.state.location.searchStr).toBe("?tab=settings");
  });
});
