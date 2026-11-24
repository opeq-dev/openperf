import { afterEach, describe, expect, it, vi } from "bun:test";

import { toastManager } from "@openperf/deft";
import { act, renderHook } from "@testing-library/react";
import { createElement, type ReactNode } from "react";

import type { AlertRuleUpdate } from "@/libs/api";
import { PreferencesProvider } from "@/providers/preferences-provider";
import { createTestProviders, mockFetch, runInRequest } from "@/testing";

import { useAlertRuleUpdate } from "./useAlertRuleUpdate";

const renderUpdate = () => {
  const { wrapper: Providers } = createTestProviders();
  const wrapper = ({ children }: { children: ReactNode }) =>
    createElement(Providers, null, createElement(PreferencesProvider, null, children));

  return runInRequest({
    headers: {
      cookie: `preferences=${encodeURIComponent(JSON.stringify({ timeZone: "utc", use24Hour: true }))}`,
    },
    callback: () => renderHook(() => useAlertRuleUpdate("r1"), { wrapper }),
  });
};

const updateRule = async (body: AlertRuleUpdate) => {
  const { readCalls } = mockFetch({ "PATCH /api/v1/alert-rules/r1": { name: "Slow API" } });
  const add = vi.spyOn(toastManager, "add");
  const { result } = await renderUpdate();

  await act(() => result.current.mutateAsync(body));

  return { calls: await readCalls(), toast: add.mock.lastCall?.[0] };
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useAlertRuleUpdate", () => {
  it.each<{ body: AlertRuleUpdate; id: string; title: string }>([
    { body: { enabled: true }, id: "alert-state:r1", title: "Alert enabled" },
    { body: { enabled: false }, id: "alert-state:r1", title: "Alert disabled" },
    { body: { mutedUntil: null }, id: "alert-mute:r1", title: "Alert unmuted" },
    { body: { name: "Slow API" }, id: "alert-saved:r1", title: "Alert saved" },
  ])("should confirm $title after sending $body", async ({ body, id, title }) => {
    const { calls, toast } = await updateRule(body);

    expect(calls).toEqual([{ method: "PATCH", path: "/api/v1/alert-rules/r1", body }]);
    expect(toast).toMatchObject({ id, title });
  });

  it("should tell when notifications resume for a muted alert", async () => {
    const { toast } = await updateRule({ mutedUntil: "2026-11-24T14:00:00.000Z" });

    expect(toast).toMatchObject({
      title: "Alert muted",
      description: expect.stringMatching(/^Notifications resume Nov 24, 2026\b.*\b14:00\.$/u),
    });
  });
});
