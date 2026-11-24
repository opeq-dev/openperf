import { describe, expect, it } from "bun:test";

import { registerDom } from "../testing";
import { shouldPropagateTrace } from "./should-propagate-trace";

registerDom();

const pageUrl = new URL("/cart", location.href);
const apiUrl = new URL("https://api.test/orders");

describe("shouldPropagateTrace", () => {
  it("should propagate to the page origin only when no targets are set", () => {
    expect(shouldPropagateTrace({ targets: undefined, url: pageUrl })).toBe(true);
    expect(shouldPropagateTrace({ targets: undefined, url: apiUrl })).toBe(false);
  });

  it("should propagate to the listed targets only when targets are set", () => {
    const targets = ["https://api.test/"];

    expect(shouldPropagateTrace({ targets, url: apiUrl })).toBe(true);
    expect(shouldPropagateTrace({ targets, url: pageUrl })).toBe(false);
    expect(shouldPropagateTrace({ targets: [], url: pageUrl })).toBe(false);
  });

  it("should match a global RegExp target on every request", () => {
    const targets = [/^https:\/\/api\.test\//gu];

    expect(shouldPropagateTrace({ targets, url: apiUrl })).toBe(true);
    expect(shouldPropagateTrace({ targets, url: apiUrl })).toBe(true);
  });
});
