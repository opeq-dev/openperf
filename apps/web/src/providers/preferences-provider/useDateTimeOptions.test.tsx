import { afterEach, describe, expect, it } from "bun:test";

import { act, renderHook } from "@testing-library/react";

import { runInRequest, setPageUrl } from "@/testing";

import { PreferencesProvider } from "./PreferencesProvider";
import { useDateTimeOptions } from "./useDateTimeOptions";
import { usePreferences } from "./usePreferences";

const renderWithCookie = (preferences: Record<string, unknown>) =>
  runInRequest({
    headers: { cookie: `preferences=${encodeURIComponent(JSON.stringify(preferences))}` },
    callback: () =>
      renderHook(() => ({ ...usePreferences(), dateTime: useDateTimeOptions() }), {
        wrapper: PreferencesProvider,
      }),
  });

afterEach(() => {
  setPageUrl("about:blank");
});

describe("useDateTimeOptions", () => {
  it("should derive the date and time options from the saved preferences", async () => {
    const { result } = await renderWithCookie({
      use24Hour: false,
      timeZone: "utc",
      firstDay: "sunday",
    });
    expect(result.current.dateTime).toEqual({ hourCycle: "h12", timeZone: "UTC", weekStartsOn: 0 });
  });

  it("should use the browser time zone for the local preference", async () => {
    const { result } = await renderWithCookie({ timeZone: "local" });
    expect(result.current.dateTime.timeZone).toBe(
      new Intl.DateTimeFormat().resolvedOptions().timeZone,
    );
  });

  it("should apply updated preferences and save them in a cookie", async () => {
    setPageUrl("http://localhost/");
    const { result } = await renderWithCookie({});
    act(() => result.current.updatePreferences({ use24Hour: false }));
    expect(result.current.dateTime.hourCycle).toBe("h12");
    expect(decodeURIComponent(document.cookie)).toContain('"use24Hour":false');
  });
});
