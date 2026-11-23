import { Trans, useLingui } from "@lingui/react/macro";
import { Property } from "@openperf/deft";
import { ATTR_SERVICE_VERSION } from "@openperf/shared/attributes";
import {
  IconBolt,
  IconPlayerPlay,
  IconPlayerStop,
  IconStopwatch,
  IconTag,
  IconWorld,
} from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";

import { PlatformIcon } from "@/components/platform-icon";
import { ProjectAvatar } from "@/components/project-avatar";
import type { Span, TraceDetail } from "@/libs/api";
import { formatClockTime, formatDuration, formatMediumDateTime } from "@/libs/format";
import { platformLabels } from "@/libs/vocabulary";
import { useOrganization } from "@/providers/organization-provider";
import { useDateTimeOptions } from "@/providers/preferences-provider";

import { TraceSidebarActivity } from "./TraceSidebarActivity";
import { TraceSidebarReplay } from "./TraceSidebarReplay";

interface TraceSidebarProps {
  root: Span | undefined;
  trace: Pick<
    TraceDetail,
    "durationMs" | "endTime" | "errorCount" | "logCount" | "projectIds" | "spanCount" | "startTime"
  >;
}

export const TraceSidebar = ({ root, trace }: TraceSidebarProps) => {
  const { t, i18n } = useLingui();
  const dateTime = useDateTimeOptions();
  const { projects } = useOrganization();
  const release =
    root?.resourceAttributes[ATTR_SERVICE_VERSION] ?? root?.attributes[ATTR_SERVICE_VERSION];
  const startedAt = formatMediumDateTime({
    ...dateTime,
    locale: i18n.locale,
    value: new Date(trace.startTime),
  });
  const endedAt = formatClockTime({ ...dateTime, locale: i18n.locale, value: trace.endTime });

  return (
    <>
      {root && (
        <Property.Section heading={t`Properties`}>
          {root.op && <Property.Root icon={<IconBolt />}>{root.op}</Property.Root>}
          {root.environment && (
            <Property.Root icon={<IconWorld />}>{root.environment}</Property.Root>
          )}
          {release && <Property.Root icon={<IconTag />}>{release}</Property.Root>}
        </Property.Section>
      )}

      {root && (
        <Property.Section heading={t`Projects`}>
          {projects
            .filter((project) => trace.projectIds.includes(project.id))
            .toSorted(
              (left, right) =>
                Number(right.id === root.projectId) - Number(left.id === root.projectId),
            )
            .map((project) => (
              <Property.Link
                icon={<ProjectAvatar project={project} />}
                key={project.id}
                render={
                  <Link
                    from="/$organizationSlug"
                    search={{ projectIds: [project.id] }}
                    to="/$organizationSlug/traces"
                  />
                }
              >
                {project.name}
              </Property.Link>
            ))}
          <Property.Root icon={<PlatformIcon platform={root.platform} />}>
            {platformLabels[root.platform]}
          </Property.Root>
        </Property.Section>
      )}

      <Property.Section heading={t`Time`}>
        <Property.Root icon={<IconPlayerPlay />}>
          <Trans>Started {startedAt}</Trans>
        </Property.Root>
        <Property.Root icon={<IconPlayerStop />}>
          <Trans>Ended {endedAt}</Trans>
        </Property.Root>
        <Property.Root icon={<IconStopwatch />}>
          {t`Duration ${formatDuration(trace.durationMs, i18n)}`}
        </Property.Root>
      </Property.Section>

      <TraceSidebarActivity trace={trace} />
      {root && <TraceSidebarReplay root={root} trace={trace} />}
    </>
  );
};
