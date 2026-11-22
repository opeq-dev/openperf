import { describe, expect, it } from "vite-plus/test";

import { isOriginAllowed } from "./is-origin-allowed";

describe("isOriginAllowed", () => {
  it.each([
    {
      label: "any origin without an allow-list",
      allowedOrigins: [],
      origin: "https://evil.test",
      expected: true,
    },
    {
      label: "a request without an origin",
      allowedOrigins: ["https://app.test"],
      origin: undefined,
      expected: true,
    },
    {
      label: "a listed origin",
      allowedOrigins: ["https://app.test"],
      origin: "https://app.test",
      expected: true,
    },
    {
      label: "an unlisted origin",
      allowedOrigins: ["https://app.test"],
      origin: "https://evil.test",
      expected: false,
    },
  ])("should answer $expected for $label", ({ allowedOrigins, origin, expected }) => {
    expect(isOriginAllowed({ allowedOrigins, origin })).toBe(expected);
  });
});
