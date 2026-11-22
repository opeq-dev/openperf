import { Trans, useLingui } from "@lingui/react/macro";
import { Button } from "@openperf/deft";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";

import { HotkeyTooltip } from "@/components/hotkey";
import { useAppHotkey } from "@/hooks";
import type { ErrorOccurrenceNavigation } from "@/libs/api";

interface NavigatorButtonsProps {
  eventId: string | undefined;
  navigation: ErrorOccurrenceNavigation | undefined;
  onSelect: (occurrenceId: string | undefined) => void;
}

export const NavigatorButtons = ({ eventId, navigation, onSelect }: NavigatorButtonsProps) => {
  const { t } = useLingui();
  const olderId = navigation?.olderId ?? undefined;
  const newerId = navigation?.newerId ?? undefined;

  useAppHotkey({
    id: "error.older",
    enabled: Boolean(olderId),
    onTrigger: () => onSelect(olderId),
  });
  useAppHotkey({
    id: "error.newer",
    enabled: Boolean(newerId),
    onTrigger: () => onSelect(newerId),
  });
  useAppHotkey({
    id: "error.latest",
    enabled: Boolean(eventId),
    onTrigger: () => onSelect(undefined),
  });

  return (
    <>
      <HotkeyTooltip
        id="error.older"
        render={
          <Button.Root
            aria-label={t`Older occurrence`}
            disabled={!olderId}
            onClick={() => onSelect(olderId)}
            shape="square"
            size="sm"
            variant="ghost"
          />
        }
      >
        <IconChevronLeft />
      </HotkeyTooltip>
      <HotkeyTooltip
        id="error.newer"
        render={
          <Button.Root
            aria-label={t`Newer occurrence`}
            disabled={!newerId}
            onClick={() => onSelect(newerId)}
            shape="square"
            size="sm"
            variant="ghost"
          />
        }
      >
        <IconChevronRight />
      </HotkeyTooltip>
      <HotkeyTooltip
        id="error.latest"
        render={
          <Button.Root
            disabled={!eventId}
            onClick={() => onSelect(undefined)}
            size="sm"
            variant="ghost"
          />
        }
      >
        <Trans>Latest</Trans>
      </HotkeyTooltip>
    </>
  );
};
