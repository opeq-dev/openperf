import { describe, expect, it } from "vite-plus/test";

import { buildGridTemplate } from "./buildGridTemplate";

describe("buildGridTemplate", () => {
  it("should keep columns without a width flexible", () => {
    expect(buildGridTemplate([{ kind: "title" }, { kind: "number", width: 88 }])).toEqual({
      full: "minmax(0,1fr) 88px",
      compact: "minmax(0,1fr) 88px",
    });
  });

  it("should drop low priority columns from the compact template", () => {
    expect(
      buildGridTemplate([
        { kind: "title" },
        { kind: "number", width: 84, priority: "low" },
        { kind: "number", width: 88 },
      ]).compact,
    ).toBe("minmax(0,1fr) 88px");
  });

  it("should use the compact width when one is provided", () => {
    expect(buildGridTemplate([{ kind: "title" }, { width: "168px", compactWidth: 40 }])).toEqual({
      full: "minmax(0,1fr) 168px",
      compact: "minmax(0,1fr) 40px",
    });
  });
});
