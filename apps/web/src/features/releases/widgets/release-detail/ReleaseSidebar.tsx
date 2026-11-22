import { Trans, useLingui } from "@lingui/react/macro";
import { Dot, Property } from "@openperf/deft";
import { IconClock, IconHistory, IconLink, IconRocket } from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";

import { ProjectAvatar } from "@/components/project-avatar";
import { Timestamp } from "@/components/timestamp";
import type { ProjectSummary, ReleaseDetail } from "@/libs/api";
import { releaseStatusLabels } from "@/libs/vocabulary";

import { releaseStatusTones } from "../../constants";
import { ReleaseHealth } from "./ReleaseHealth";

interface ReleaseSidebarProps {
  project: (projectId: string) => ProjectSummary | undefined;
  release: ReleaseDetail;
}

export const ReleaseSidebar = ({ project, release }: ReleaseSidebarProps) => {
  const { t } = useLingui();
  const releasedAt = (
    <Timestamp date={release.releasedAt ?? release.createdAt} display="relative" />
  );
  const lastSeen = release.lastSeenAt && <Timestamp date={release.lastSeenAt} display="relative" />;
  const projects = release.projects
    .map((item) => project(item.projectId))
    .filter((item) => item !== undefined);

  return (
    <>
      <Property.Section heading={t`Properties`}>
        <Property.Root
          icon={
            <span className="flex size-4 items-center justify-center">
              <Dot.Root tone={releaseStatusTones[release.status]} />
            </span>
          }
        >
          {releaseStatusLabels[release.status]}
        </Property.Root>
        <Property.Root icon={<IconRocket />}>
          <Trans>Released {releasedAt}</Trans>
        </Property.Root>
        {lastSeen && (
          <Property.Root icon={<IconClock />}>
            <Trans>Last seen {lastSeen}</Trans>
          </Property.Root>
        )}
        {release.previousRelease && (
          <Property.Link
            icon={<IconHistory />}
            render={
              <Link
                from="/$organizationSlug"
                params={{ id: release.previousRelease.id }}
                to="/$organizationSlug/releases/$id"
              />
            }
          >
            <Trans>Previous {release.previousRelease.version}</Trans>
          </Property.Link>
        )}
        {release.url && (
          <Property.Link
            icon={<IconLink />}
            render={
              <a aria-label={release.url} href={release.url} rel="noreferrer" target="_blank" />
            }
            title={release.url}
          >
            {release.url}
          </Property.Link>
        )}
      </Property.Section>

      {projects.length > 0 && (
        <Property.Section heading={t`Projects`}>
          {projects.map((item) => (
            <Property.Link
              icon={<ProjectAvatar project={item} />}
              key={item.id}
              render={
                <Link
                  from="/$organizationSlug"
                  search={{ projectIds: [item.id] }}
                  to="/$organizationSlug/releases"
                />
              }
            >
              {item.name}
            </Property.Link>
          ))}
        </Property.Section>
      )}

      <ReleaseHealth release={release} />
    </>
  );
};
