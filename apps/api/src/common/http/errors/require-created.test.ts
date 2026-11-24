import { describe, expect, it } from "bun:test";

import { requireCreated } from "./require-created";

describe("requireCreated", () => {
  it("should name the row that was not created", () => {
    expect(() => requireCreated(undefined, "Project")).toThrow("Project was not created");
  });
});
