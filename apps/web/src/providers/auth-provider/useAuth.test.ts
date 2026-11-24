import { describe, expect, it } from "bun:test";

import { renderHook } from "@testing-library/react";

import { useAuth } from "./useAuth";

describe("useAuth", () => {
  it("should fail outside the AuthProvider", () => {
    expect(() => renderHook(() => useAuth())).toThrow("AuthProvider is missing");
  });
});
