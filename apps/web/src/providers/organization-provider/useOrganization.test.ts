import { describe, expect, it } from "bun:test";

import { renderHook } from "@testing-library/react";

import { useOrganization } from "./useOrganization";

describe("useOrganization", () => {
  it("should fail outside the OrganizationProvider", () => {
    expect(() => renderHook(() => useOrganization())).toThrow("OrganizationProvider is missing");
  });
});
