import { Trans, useLingui } from "@lingui/react/macro";
import { Button, Menu } from "@openperf/deft";
import {
  IconAlertCircle,
  IconArrowRight,
  IconArrowsUpDown,
  IconListDetails,
  IconPointer,
  IconPointFilled,
  IconTerminal2,
  type TablerIcon,
} from "@tabler/icons-react";
import type { RefObject } from "react";

import { formatNumber } from "@/libs/format";

import { formatTimecode, type ReplayMark, type ReplayMarkKind } from "../libs";

interface ReplayEventsMenuProps {
  container: RefObject<HTMLElement | null>;
  disabled: boolean;
  marks: readonly ReplayMark[];
  onSelect: (offsetMs: number) => void;
}

const MARK_ICONS: Record<ReplayMarkKind, TablerIcon> = {
  breadcrumb: IconPointFilled,
  click: IconPointer,
  console: IconTerminal2,
  error: IconAlertCircle,
  navigation: IconArrowRight,
  request: IconArrowsUpDown,
};

export const ReplayEventsMenu = ({
  container,
  disabled,
  marks,
  onSelect,
}: ReplayEventsMenuProps) => {
  const { i18n } = useLingui();

  return (
    <Menu.Root>
      <Menu.Trigger
        render={<Button.Root disabled={disabled || marks.length === 0} size="sm" variant="ghost" />}
      >
        <IconListDetails />
        <Trans>Events</Trans>
        <span className="font-normal text-muted tabular-nums">
          {formatNumber(marks.length, i18n)}
        </span>
      </Menu.Trigger>
      <Menu.Content align="end" className="max-h-96 w-80" container={container} side="top">
        {marks.map((mark) => {
          const Icon = MARK_ICONS[mark.kind];

          return (
            <Menu.Item
              key={mark.id}
              onClick={() => onSelect(mark.offsetMs)}
              tone={
                mark.kind === "error" || (mark.kind === "request" && mark.level === "error")
                  ? "danger"
                  : "default"
              }
              trailing={formatTimecode(mark.offsetMs)}
            >
              <Icon />
              <span className="truncate">{mark.label}</span>
            </Menu.Item>
          );
        })}
      </Menu.Content>
    </Menu.Root>
  );
};
