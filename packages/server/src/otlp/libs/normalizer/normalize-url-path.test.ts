import { describe, expect, it } from "bun:test";

import { normalizeUrlPath } from "./normalize-url-path";

describe("normalizeUrlPath", () => {
  it.each([
    ["/orders/42/items/9f1c2d3e-4b5a-6c7d-8e9f-0a1b2c3d4e5f", "/orders/:id/items/:id"],
    ["/sessions/a1b2c3d4e5f60718", "/sessions/:id"],
    ["/cart?promo=1#summary", "/cart"],
    ["https://shop.example.com/products/17?ref=home", "/products/:id"],
    ["/products/blue-shoes", "/products/blue-shoes"],
    ["https://shop.example.com", "/"],
    ["checkout/42?step=2", "checkout/:id"],
  ])("should normalize %s to %s", (url, expected) => {
    expect(normalizeUrlPath(url)).toBe(expected);
  });
});
