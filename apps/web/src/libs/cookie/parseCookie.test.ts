import { describe, expect, it } from "vite-plus/test";

import { parseCookie } from "./parseCookie";

describe("parseCookie", () => {
  it("should read and decode the named cookie", () => {
    expect(parseCookie("a=1; groups=%7B%22x%22%3Atrue%7D; b=2", "groups")).toBe('{"x":true}');
  });

  it("should not match a cookie whose name only starts with the requested one", () => {
    expect(parseCookie("groups-old=1", "groups")).toBeUndefined();
  });

  it("should return nothing when the cookie is missing", () => {
    expect(parseCookie("", "groups")).toBeUndefined();
  });
});
