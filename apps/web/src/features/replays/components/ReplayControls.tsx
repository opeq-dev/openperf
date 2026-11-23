import { useLingui } from "@lingui/react/macro";
import { Button } from "@openperf/deft";
import {
  IconMaximize,
  IconMinimize,
  IconPlayerPauseFilled,
  IconPlayerPlayFilled,
} from "@tabler/icons-react";
import type { ReactNode } from "react";

import { formatTimecode } from "../libs";

interface ReplayControlsProps {
  children: ReactNode;
  currentMs: number;
  disabled: boolean;
  durationMs: number;
  fullscreen: boolean;
  onToggle: () => void;
  onToggleFullscreen: () => void;
  playing: boolean;
}

export const ReplayControls = ({
  children,
  currentMs,
  disabled,
  durationMs,
  fullscreen,
  onToggle,
  onToggleFullscreen,
  playing,
}: ReplayControlsProps) => {
  const { t } = useLingui();

  return (
    <div className="flex items-center gap-1">
      <Button.Root
        aria-label={playing ? t`Pause` : t`Play`}
        disabled={disabled}
        onClick={onToggle}
        shape="square"
        size="sm"
        variant="primary"
      >
        {playing ? <IconPlayerPauseFilled /> : <IconPlayerPlayFilled />}
      </Button.Root>
      <span className="mr-auto ml-2 font-medium whitespace-nowrap tabular-nums">
        {formatTimecode(currentMs)}{" "}
        <span className="font-normal text-muted">/ {formatTimecode(durationMs)}</span>
      </span>
      {children}
      <Button.Root
        aria-label={fullscreen ? t`Exit full screen` : t`Full screen`}
        disabled={disabled}
        onClick={onToggleFullscreen}
        shape="square"
        size="sm"
        variant="ghost"
      >
        {fullscreen ? <IconMinimize /> : <IconMaximize />}
      </Button.Root>
    </div>
  );
};
