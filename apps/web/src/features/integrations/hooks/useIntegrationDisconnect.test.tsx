import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import { useIntegrationDisconnect } from "./useIntegrationDisconnect";

afterEach(() => {
  vi.restoreAllMocks();
});

const renderDisconnect = () =>
  renderHookWithProviders(() =>
    useIntegrationDisconnect({
      errorTitle: "Could not disconnect Slack",
      successDescription: "Alerts stop going to Slack.",
      successTitle: "Slack disconnected",
    }),
  );

describe("useIntegrationDisconnect", () => {
  it("should disconnect, refresh the integrations and alert rules and confirm it", async () => {
    const add = vi.spyOn(toastManager, "add").mockReturnValue("toast");
    mockFetch({ "DELETE /api/v1/integrations/i1": {} });
    const { queryClient, result } = renderDisconnect();
    const keys = ["integrationFindAll", "alertRuleFindAll", "alertRuleFindOne"];
    keys.forEach((id) => queryClient.setQueryData([{ _id: id }], []));
    await act(() => result.current.mutateAsync("i1"));
    expect(keys.map((id) => queryClient.getQueryState([{ _id: id }])?.isInvalidated)).toEqual([
      true,
      true,
      true,
    ]);
    expect(add).toHaveBeenCalledWith({
      title: "Slack disconnected",
      description: "Alerts stop going to Slack.",
    });
  });

  it("should show the given error title when disconnecting fails", async () => {
    const add = vi.spyOn(toastManager, "add").mockReturnValue("toast");
    mockFetch();
    const { result } = renderDisconnect();
    await act(() => result.current.mutateAsync("i1").catch(() => null));
    expect(add).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Could not disconnect Slack", type: "danger" }),
    );
  });
});
