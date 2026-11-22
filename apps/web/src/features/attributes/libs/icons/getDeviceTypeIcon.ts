import { IconDeviceDesktop, IconDeviceMobile, IconDeviceTablet } from "@tabler/icons-react";

export const getDeviceTypeIcon = (kind: string | undefined) => {
  const value = kind?.toLowerCase() ?? "";

  if (/tablet|ipad/u.test(value)) {
    return IconDeviceTablet;
  }

  return /mobile|phone/u.test(value) ? IconDeviceMobile : IconDeviceDesktop;
};
