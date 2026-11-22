import { describe, expect, it } from "vite-plus/test";

import { slugify } from "./slugify";

describe("slugify", () => {
  it.each([
    { value: "Acme Web App", expected: "acme-web-app" },
    { value: "Café Señor", expected: "cafe-senor" },
    { value: "  --Hello, World!!--  ", expected: "hello-world" },
    { value: "Привет", expected: "" },
    { value: "a".repeat(60), expected: "a".repeat(48) },
    { value: `${"a".repeat(47)} b`, expected: "a".repeat(47) },
  ])("should turn $value into $expected", ({ value, expected }) => {
    expect(slugify(value)).toBe(expected);
  });
});
