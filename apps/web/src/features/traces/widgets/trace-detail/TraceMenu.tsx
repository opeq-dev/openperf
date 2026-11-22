import { Trans, useLingui } from "@lingui/react/macro";
import { Button, Menu, useCopy } from "@openperf/deft";
import { IconCopy, IconDots, IconHash, IconLink } from "@tabler/icons-react";

import { HotkeyKbd } from "@/components/hotkey";
import type { Span, TraceDetail } from "@/libs/api";

interface TraceMenuProps {
  onCopyLink: () => void;
  span: Pick<Span, "spanId"> | undefined;
  trace: Pick<TraceDetail, "traceId">;
}

export const TraceMenu = ({ onCopyLink, span, trace }: TraceMenuProps) => {
  const { t } = useLingui();
  const copy = useCopy();

  return (
    <Menu.Root>
      <Menu.Trigger
        render={
          <Button.Root aria-label={t`More actions`} shape="square" size="sm" variant="ghost" />
        }
      >
        <IconDots />
      </Menu.Trigger>
      <Menu.Content align="end">
        <Menu.Item onClick={onCopyLink} trailing={<HotkeyKbd id="detail.copyLink" />}>
          <IconLink />
          <Trans>Copy link</Trans>
        </Menu.Item>
        <Menu.Item
          onClick={() =>
            copy(trace.traceId, { title: t`Trace ID copied`, description: trace.traceId })
          }
        >
          <IconCopy />
          <Trans>Copy trace ID</Trans>
        </Menu.Item>
        {span && (
          <Menu.Item
            onClick={() =>
              copy(span.spanId, { title: t`Span ID copied`, description: span.spanId })
            }
          >
            <IconHash />
            <Trans>Copy span ID</Trans>
          </Menu.Item>
        )}
      </Menu.Content>
    </Menu.Root>
  );
};
