import { describe, expect, it } from "bun:test";

import { renderHook } from "@testing-library/react";

import { usePreferences } from "./usePreferences";

describe("usePreferences", () => {
  it("should fail outside the PreferencesProvider", () => {
    expect(() => renderHook(() => usePreferences())).toThrow("PreferencesProvider is missing");
  });
});
