import { Plural, Trans, useLingui } from "@lingui/react/macro";
import { Property, Skeleton, Tooltip } from "@openperf/deft";
import { IconActivity, IconClock, IconHistory, IconUsers } from "@tabler/icons-react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { TimestampDetails } from "@/components/timestamp";
import { getStatDelta } from "@/features/releases/libs";
import { useNow } from "@/hooks";
import {
  type ErrorGroupDetail,
  type ErrorRelease,
  errorReleaseFindReleasesOptions,
  type ErrorStatsData,
  errorStatsOptions,
} from "@/libs/api";
import { formatNumber, formatRelativeTime } from "@/libs/format";
import { cn } from "@/libs/tailwind";

interface SeenItemProps {
  children: ReactNode;
  date: string;
  icon: ReactNode;
  release: ErrorRelease | null | undefined;
}

const SeenItem = ({ children, date, icon, release }: SeenItemProps) => (
  <Tooltip.Root>
    <Tooltip.Trigger
      render={
        release ? (
          <Property.Link
            icon={icon}
            render={
              <Link
                from="/$organizationSlug"
                params={{ id: release.id }}
                to="/$organizationSlug/releases/$id"
              />
            }
          />
        ) : (
          <Property.Root icon={icon} />
        )
      }
    >
      {children}
    </Tooltip.Trigger>
    <Tooltip.Content side="bottom">
      {release && (
        <span className="block">
          <Trans>Release {release.version}</Trans>
        </span>
      )}
      <TimestampDetails date={new Date(date)} />
    </Tooltip.Content>
  </Tooltip.Root>
);

interface ErrorSidebarActivityProps {
  error: Pick<ErrorGroupDetail, "firstSeenAt" | "id" | "lastSeenAt">;
  query: ErrorStatsData["query"];
}

export const ErrorSidebarActivity = ({ error, query }: ErrorSidebarActivityProps) => {
  const { t, i18n } = useLingui();
  const now = useNow();
  const { data: stats } = useQuery({
    ...errorStatsOptions({ path: { id: error.id }, query }),
    placeholderData: keepPreviousData,
  });
  const { data: releases } = useQuery(errorReleaseFindReleasesOptions({ path: { id: error.id } }));
  const delta = stats
    ? getStatDelta({
        i18n,
        current: stats.events,
        previous: stats.previousEvents,
        format: (value) => formatNumber(value, i18n),
        lowerIsBetter: true,
      })
    : undefined;
  const renderSeen = (date: string) => (
    <time dateTime={date} suppressHydrationWarning={true}>
      {formatRelativeTime({ elapsed: now - Date.parse(date), display: "relative", i18n })}
    </time>
  );
  const firstSeen = renderSeen(error.firstSeenAt);
  const lastSeen = error.lastSeenAt ? renderSeen(error.lastSeenAt) : undefined;

  return (
    <Property.Section heading={t`Activity`}>
      <Property.Root
        icon={<IconActivity />}
        meta={
          delta && (
            <span className={cn(delta.worse && "text-warning")}>
              <Trans>
                {delta.text}
                <span className="sr-only"> vs previous period</span>
              </Trans>
            </span>
          )
        }
      >
        {stats ? (
          <Plural one="# event" other="# events" value={stats.events} />
        ) : (
          <Skeleton.Root className="h-3.5 w-20" />
        )}
      </Property.Root>
      <Property.Root icon={<IconUsers />}>
        {stats ? (
          <Plural one="# user" other="# users" value={stats.users} />
        ) : (
          <Skeleton.Root className="h-3.5 w-16" />
        )}
      </Property.Root>
      <SeenItem date={error.firstSeenAt} icon={<IconHistory />} release={releases?.first}>
        <Trans>First seen {firstSeen}</Trans>
      </SeenItem>
      {error.lastSeenAt && (
        <SeenItem date={error.lastSeenAt} icon={<IconClock />} release={releases?.last}>
          <Trans>Last seen {lastSeen}</Trans>
        </SeenItem>
      )}
    </Property.Section>
  );
};
