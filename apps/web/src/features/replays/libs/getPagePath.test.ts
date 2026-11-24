import { describe, expect, it } from "bun:test";

import { getPagePath } from "./getPagePath";

describe("getPagePath", () => {
  it.each([
    { url: "https://shop.test/cart?step=2#top", expected: "/cart?step=2" },
    { url: "/cart", expected: "/cart" },
  ])("should show $url as $expected", ({ url, expected }) => {
    expect(getPagePath(url)).toBe(expected);
  });
});
