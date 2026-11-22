import { IconMail } from "@tabler/icons-react";

import { BrandLogo } from "@/components/brand-logo";
import type { AlertChannel } from "@/libs/api";

import { alertProviders } from "../constants";

interface AlertChannelIconProps {
  channel: AlertChannelId;
  className?: string;
}

type AlertChannelId = AlertChannel;

export const AlertChannelIcon = ({ channel, className }: AlertChannelIconProps) => {
  const provider = alertProviders.find((item) => item.id === channel);

  return provider ? (
    <BrandLogo className={className} logo={provider.logo} />
  ) : (
    <IconMail className={className} />
  );
};
