import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { ScrollArea, Table, Tabs } from "@openperf/deft";
import { Link } from "@tanstack/react-router";
import { useState } from "react";

import type { ReplayDetail } from "@/libs/api";
import { formatNumber } from "@/libs/format";
import { cn } from "@/libs/tailwind";

import { ReplayTimelineRow } from "../../components";
import type { ReplayEntry, ReplayEntryCategory } from "../../libs";

interface ReplayTimelineProps {
  currentMs: number;
  entries: readonly ReplayEntry[];
  onSelect: (offsetMs: number) => void;
  replay: Pick<ReplayDetail, "endedAt" | "projectId" | "sessionId" | "startedAt">;
}

const CATEGORY_TABS: { key: ReplayEntryCategory; label: MessageDescriptor }[] = [
  { key: "errors", label: msg`Errors` },
  { key: "requests", label: msg`Requests` },
  { key: "console", label: msg`Console` },
  { key: "logs", label: msg`Logs` },
];

export const ReplayTimeline = ({ currentMs, entries, onSelect, replay }: ReplayTimelineProps) => {
  const { i18n, t } = useLingui();
  const [category, setCategory] = useState<"all" | ReplayEntryCategory>("all");
  const played = entries.filter((entry) => entry.offsetMs <= currentMs);
  const rows = played.filter((entry) => category === "all" || entry.category === category);

  return (
    <section aria-label={t`Timeline`} className="flex shrink-0 flex-col border-t border-subtle">
      <div className="flex h-11 shrink-0 items-center gap-2 px-3">
        <Tabs.Root
          onValueChange={(value: "all" | ReplayEntryCategory) => setCategory(value)}
          value={category}
        >
          <Tabs.List>
            <Tabs.Tab value="all">
              <Trans>All</Trans>
            </Tabs.Tab>
            {CATEGORY_TABS.filter(({ key }) => entries.some((entry) => entry.category === key)).map(
              ({ key, label }) => {
                const count = played.filter((entry) => entry.category === key).length;

                return (
                  <Tabs.Tab key={key} value={key}>
                    {i18n._(label)}
                    <span
                      className={cn(
                        "font-normal tabular-nums",
                        key === "errors" && count > 0 ? "text-danger" : "text-muted",
                      )}
                    >
                      {formatNumber(count, i18n)}
                    </span>
                  </Tabs.Tab>
                );
              },
            )}
          </Tabs.List>
        </Tabs.Root>
        {entries.some((entry) => entry.kind === "log") && (
          <Link
            className="ml-auto shrink-0"
            from="/$organizationSlug"
            search={{ sessionId: replay.sessionId, from: replay.startedAt, to: replay.endedAt }}
            to="/$organizationSlug/logs"
          >
            <Trans>Open in Logs</Trans>
          </Link>
        )}
      </div>
      {rows.length > 0 ? (
        <ScrollArea.Root className="h-64" stickToBottom={true}>
          <div className="px-3 pb-2">
            <Table.Root columns="3rem minmax(0,1fr) auto" density="compact">
              <Table.Body>
                {rows.map((entry, index) => (
                  <ReplayTimelineRow
                    current={index === rows.length - 1}
                    entry={entry}
                    key={entry.id}
                    onSelect={onSelect}
                    projectId={replay.projectId}
                  />
                ))}
              </Table.Body>
            </Table.Root>
          </div>
        </ScrollArea.Root>
      ) : (
        <p className="grid h-64 place-items-center px-3 text-center text-muted">
          {entries.length > 0 ? (
            <Trans>Events show up here as the replay plays.</Trans>
          ) : (
            <Trans>This session recorded no events.</Trans>
          )}
        </p>
      )}
    </section>
  );
};
