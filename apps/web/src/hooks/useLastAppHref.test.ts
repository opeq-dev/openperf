import { afterEach, describe, expect, it } from "bun:test";

import { act, renderHook } from "@testing-library/react";

import { useLastAppHref } from "./useLastAppHref";

const storageKey = "openperf:last-app-href";

afterEach(() => {
  sessionStorage.clear();
});

describe("useLastAppHref", () => {
  it("should return the last visited page of the organization", () => {
    sessionStorage.setItem(storageKey, JSON.stringify("/acme/traces?range=1h"));
    const { result } = renderHook(() => useLastAppHref("acme"));
    expect(result.current[0]).toBe("/acme/traces?range=1h");
  });

  it.each([
    { name: "a page of another organization", stored: "/beta/traces" },
    { name: "a page outside the app sections", stored: "/acme/settings" },
  ])("should fall back to the logs for $name", ({ stored }) => {
    sessionStorage.setItem(storageKey, JSON.stringify(stored));
    const { result } = renderHook(() => useLastAppHref("acme"));
    expect(result.current[0]).toBe("/acme/logs");
  });

  it("should remember a newly visited page", () => {
    const { result } = renderHook(() => useLastAppHref("acme"));
    act(() => result.current[1]("/acme/errors"));
    expect(result.current[0]).toBe("/acme/errors");
  });
});
