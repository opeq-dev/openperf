import { IconDeviceDesktop, IconDeviceMobile, IconDeviceTablet } from "@tabler/icons-react";
import { describe, expect, it } from "vite-plus/test";

import { getDeviceTypeIcon } from "./getDeviceTypeIcon";

describe("getDeviceTypeIcon", () => {
  it("should pick the tablet icon for tablets", () => {
    expect(getDeviceTypeIcon("Tablet")).toBe(IconDeviceTablet);
    expect(getDeviceTypeIcon("iPad Pro")).toBe(IconDeviceTablet);
  });

  it("should pick the mobile icon for phones", () => {
    expect(getDeviceTypeIcon("Mobile")).toBe(IconDeviceMobile);
    expect(getDeviceTypeIcon("iPhone 14 Pro")).toBe(IconDeviceMobile);
  });

  it("should fall back to the desktop icon", () => {
    expect(getDeviceTypeIcon("Desktop")).toBe(IconDeviceDesktop);
    expect(getDeviceTypeIcon(undefined)).toBe(IconDeviceDesktop);
  });
});
