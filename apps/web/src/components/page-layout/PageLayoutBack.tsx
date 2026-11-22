import { Trans } from "@lingui/react/macro";
import { Button } from "@openperf/deft";
import { IconArrowLeft } from "@tabler/icons-react";
import type { ReactElement } from "react";

import { HotkeyTooltip } from "@/components/hotkey";
import { cn } from "@/libs/tailwind";

interface PageLayoutBackProps {
  render: ReactElement;
}

export const PageLayoutBack = ({ render }: PageLayoutBackProps) => (
  <HotkeyTooltip
    id="detail.back"
    render={<Button.Root className={cn("md:-ml-2")} render={render} size="sm" variant="ghost" />}
  >
    <IconArrowLeft />
    <Trans>Back</Trans>
  </HotkeyTooltip>
);
