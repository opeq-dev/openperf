import { describe, expect, it } from "vite-plus/test";

import { quoteToken } from "./quoteToken";
import { unquoteToken } from "./unquoteToken";

describe("quoteToken", () => {
  it.each(["plain", "two words", 'say "hi"', "a,b", "back\\slash", "", "k:v"])(
    "should read back %s unchanged",
    (value) => {
      expect(unquoteToken(quoteToken(value))).toBe(value);
    },
  );

  it("should leave plain tokens unquoted", () => {
    expect(quoteToken("error")).toBe("error");
  });

  it("should read an unclosed quote up to the end", () => {
    expect(unquoteToken('"half open')).toBe("half open");
  });
});
