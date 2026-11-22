import {
  IconBrowser,
  IconDeviceMobile,
  IconHelpCircle,
  IconServer,
  type TablerIcon,
} from "@tabler/icons-react";
import type { ComponentProps } from "react";

import type { Platform } from "@/libs/api";

const platformIcons: Record<Platform, TablerIcon> = {
  server: IconServer,
  browser: IconBrowser,
  mobile: IconDeviceMobile,
  unknown: IconHelpCircle,
};

interface PlatformIconProps extends ComponentProps<TablerIcon> {
  platform: Platform;
}

export const PlatformIcon = ({ platform, ...props }: PlatformIconProps) => {
  const Icon = platformIcons[platform];

  return <Icon {...props} />;
};
