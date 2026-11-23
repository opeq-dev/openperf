import { Trans, useLingui } from "@lingui/react/macro";
import { Block, Table } from "@openperf/deft";
import { IconAlertCircle, IconAlertTriangle, IconTerminal2 } from "@tabler/icons-react";

import { formatNumber } from "@/libs/format";
import { cn } from "@/libs/tailwind";

import { formatTimecode, type ReplayMark } from "../../libs";

interface ReplayConsoleProps {
  marks: readonly ReplayMark[];
  onSelect: (offsetMs: number) => void;
}

const LEVEL_ICONS = {
  error: { className: "text-danger", icon: IconAlertCircle },
  warn: { className: "text-warning", icon: IconAlertTriangle },
};

export const ReplayConsole = ({ marks, onSelect }: ReplayConsoleProps) => {
  const { i18n, t } = useLingui();
  const lines = marks.filter((mark) => mark.kind === "console");

  return lines.length > 0 ? (
    <Block.Root aria-label={t`Console`}>
      <Block.Header>
        <Block.Title>
          <Trans>Console</Trans>
        </Block.Title>
        <Block.Meta>{formatNumber(lines.length, i18n)}</Block.Meta>
      </Block.Header>
      <Table.Root columns="minmax(0,1fr) auto" density="compact">
        <Table.Body>
          {lines.map((line) => {
            const level =
              line.level === "error" || line.level === "warn"
                ? LEVEL_ICONS[line.level]
                : { className: "text-icon", icon: IconTerminal2 };

            return (
              <Table.Row key={line.id} onClick={() => onSelect(line.offsetMs)}>
                <Table.Cell area="title" tone="secondary">
                  <level.icon className={cn("size-4 shrink-0", level.className)} />
                  <span className="truncate font-mono text-code">{line.label}</span>
                </Table.Cell>
                <Table.Cell area="meta" numeric={true} tone="icon">
                  {formatTimecode(line.offsetMs)}
                </Table.Cell>
              </Table.Row>
            );
          })}
        </Table.Body>
      </Table.Root>
    </Block.Root>
  ) : null;
};
