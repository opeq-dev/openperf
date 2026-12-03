import { describe, expect, it } from "bun:test";

import { toText } from "./to-text";

describe("toText", () => {
  it("should return a file that was bundled as text", () => {
    expect(toText("services: {}")).toBe("services: {}");
  });

  it("should refuse a file that the bundler parsed instead of inlining", () => {
    expect(() => toText({ services: {} })).toThrow(TypeError);
  });
});
