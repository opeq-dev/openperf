import { describe, expect, it } from "vite-plus/test";

import { getHttpUrl } from "./getHttpUrl";

describe("getHttpUrl", () => {
  it.each(["https://shop.test/u/1", "HTTP://shop.test/a.png"])("should keep %s", (value) => {
    expect(getHttpUrl(value)).toBe(value);
  });

  it.each(["javascript:alert(1)", "data:text/html,x", "//shop.test/u/1", "", undefined])(
    "should drop %s",
    (value) => {
      expect(getHttpUrl(value)).toBeUndefined();
    },
  );
});
