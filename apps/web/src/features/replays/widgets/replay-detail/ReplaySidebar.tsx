import { plural } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { Property } from "@openperf/deft";
import {
  IconActivity,
  IconBrowser,
  IconBug,
  IconDeviceDesktop,
  IconFiles,
  IconPlayerPlay,
  IconPointer,
  IconStopwatch,
  IconTag,
  IconWorld,
} from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";

import { ProjectAvatar } from "@/components/project-avatar";
import type { ReplayDetail } from "@/libs/api";
import { formatDuration, formatMediumDateTime, formatPercent } from "@/libs/format";
import { useOrganization } from "@/providers/organization-provider";
import { useDateTimeOptions } from "@/providers/preferences-provider";

import { ReplayUserCard } from "../../components";
import { formatViewport } from "../../libs";

interface ReplaySidebarProps {
  onSelectErrors: (() => void) | undefined;
  pages: number;
  replay: Omit<ReplayDetail, "logs" | "segments">;
}

export const ReplaySidebar = ({ onSelectErrors, pages, replay }: ReplaySidebarProps) => {
  const { i18n, t } = useLingui();
  const dateTime = useDateTimeOptions();
  const project = useOrganization().projects.find((item) => item.id === replay.projectId);
  const errorCount = Math.max(replay.errorCount, replay.errors.length);
  const errors = t`${plural(errorCount, { one: "# error", other: "# errors" })}`;
  const viewport = formatViewport(replay.viewport, i18n);
  const active = formatPercent(
    replay.durationMs > 0 ? replay.activeMs / replay.durationMs : 0,
    i18n,
  );
  const startedAt = formatMediumDateTime({
    ...dateTime,
    locale: i18n.locale,
    seconds: false,
    value: new Date(replay.startedAt),
  });

  return (
    <>
      {replay.user && (
        <Property.Section heading={t`User`}>
          <ReplayUserCard user={replay.user} />
        </Property.Section>
      )}

      <Property.Section heading={t`Activity`}>
        {onSelectErrors ? (
          <Property.Link icon={<IconBug className="text-danger" />} onClick={onSelectErrors}>
            {errors}
          </Property.Link>
        ) : (
          <Property.Root icon={<IconBug className={errorCount > 0 ? "text-danger" : undefined} />}>
            {errors}
          </Property.Root>
        )}
        <Property.Root icon={<IconPointer />}>
          {t`${plural(replay.clickCount, { one: "# click", other: "# clicks" })}`}
        </Property.Root>
        <Property.Root icon={<IconFiles />}>
          {t`${plural(pages, { one: "# page", other: "# pages" })}`}
        </Property.Root>
        <Property.Root icon={<IconActivity />}>
          <Trans>Active {active} of the time</Trans>
        </Property.Root>
      </Property.Section>

      {project && (
        <Property.Section heading={t`Project`}>
          <Property.Link
            icon={<ProjectAvatar project={project} />}
            render={
              <Link
                from="/$organizationSlug"
                search={{ projectIds: [project.id] }}
                to="/$organizationSlug/replays"
              />
            }
          >
            {project.name}
          </Property.Link>
          {replay.environment && (
            <Property.Root icon={<IconWorld />}>{replay.environment}</Property.Root>
          )}
          {replay.release && <Property.Root icon={<IconTag />}>{replay.release}</Property.Root>}
        </Property.Section>
      )}

      <Property.Section heading={t`Device`}>
        {replay.browserName && (
          <Property.Root icon={<IconBrowser />}>
            {replay.browserName} {replay.browserVersion}
          </Property.Root>
        )}
        <Property.Root icon={<IconDeviceDesktop />}>
          {replay.osName ? `${replay.osName} · ${viewport}` : viewport}
        </Property.Root>
      </Property.Section>

      <Property.Section heading={t`Time`}>
        <Property.Root icon={<IconPlayerPlay />}>
          <Trans>Started {startedAt}</Trans>
        </Property.Root>
        <Property.Root icon={<IconStopwatch />}>
          {t`Duration ${formatDuration(replay.durationMs, i18n)}`}
        </Property.Root>
      </Property.Section>
    </>
  );
};
