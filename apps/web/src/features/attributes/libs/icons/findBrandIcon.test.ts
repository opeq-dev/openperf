import { SiGooglechrome, SiOpera, SiOperagx, SiSafari } from "@icons-pack/react-simple-icons";
import { describe, expect, it } from "vite-plus/test";

import { browserIcons, osIcons, runtimeIcons } from "./constants";
import { findBrandIcon } from "./findBrandIcon";

describe("findBrandIcon", () => {
  it("should not mistake chrome os for a browser family", () => {
    expect(findBrandIcon("Chrome OS", osIcons)).toBe(SiGooglechrome);
  });

  it("should prefer the more specific browser pattern", () => {
    expect(findBrandIcon("Opera GX", browserIcons)).toBe(SiOperagx);
    expect(findBrandIcon("Opera", browserIcons)).toBe(SiOpera);
    expect(findBrandIcon("Mobile Safari", browserIcons)).toBe(SiSafari);
    expect(findBrandIcon("Chromium", browserIcons)).toBe(SiGooglechrome);
  });

  it("should return nothing for brands without an icon", () => {
    expect(findBrandIcon("Windows", osIcons)).toBeNull();
    expect(findBrandIcon("Edge", browserIcons)).toBeNull();
    expect(findBrandIcon("Zig", runtimeIcons)).toBeNull();
    expect(findBrandIcon(undefined, osIcons)).toBeNull();
  });
});
