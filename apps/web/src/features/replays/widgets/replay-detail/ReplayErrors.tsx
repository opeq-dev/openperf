import { Trans, useLingui } from "@lingui/react/macro";
import { Block, Table } from "@openperf/deft";
import { Link } from "@tanstack/react-router";

import { ProjectAvatar } from "@/components/project-avatar";
import type { ReplayDetail } from "@/libs/api";
import { formatNumber } from "@/libs/format";
import { useOrganization } from "@/providers/organization-provider";

import { ERROR_LEAD_MS } from "../../constants";
import { formatTimecode, getErrorOffset, type ReplayMark } from "../../libs";

interface ReplayErrorsProps {
  marks: readonly ReplayMark[];
  onSelect: (offsetMs: number) => void;
  replay: Pick<ReplayDetail, "errors" | "projectId" | "startedAt">;
}

export const ReplayErrors = ({ marks, onSelect, replay }: ReplayErrorsProps) => {
  const { i18n, t } = useLingui();
  const { projects } = useOrganization();

  return replay.errors.length > 0 ? (
    <Block.Root aria-label={t`Errors`} id="replay-errors">
      <Block.Header>
        <Block.Title>
          <Trans>Errors</Trans>
        </Block.Title>
        <Block.Meta>{formatNumber(replay.errors.length, i18n)}</Block.Meta>
      </Block.Header>
      <Table.Root columns="minmax(0,1fr) auto auto auto" density="compact">
        <Table.Body>
          {replay.errors.map((error) => {
            const offsetMs = getErrorOffset({ error, marks, replay });
            const project =
              error.projectId === replay.projectId
                ? undefined
                : projects.find((item) => item.id === error.projectId);

            return (
              <Table.Row
                key={error.id}
                onClick={() => onSelect(Math.max(0, offsetMs - ERROR_LEAD_MS))}
              >
                <Table.Cell area="title" weight="medium">
                  <span className="shrink-0 text-danger">{error.type}</span>
                  <span className="truncate font-normal text-muted">{error.message}</span>
                </Table.Cell>
                <Table.Cell tone="secondary">
                  {project && (
                    <>
                      <ProjectAvatar project={project} />
                      {project.name}
                    </>
                  )}
                </Table.Cell>
                <Table.Cell area="aside">
                  {error.groupId && (
                    <Link
                      from="/$organizationSlug"
                      onClick={(event) => event.stopPropagation()}
                      params={{ id: error.groupId }}
                      to="/$organizationSlug/errors/$id"
                    >
                      <Trans>Open issue</Trans>
                    </Link>
                  )}
                </Table.Cell>
                <Table.Cell area="meta" numeric={true} tone="icon">
                  {formatTimecode(offsetMs)}
                </Table.Cell>
              </Table.Row>
            );
          })}
        </Table.Body>
      </Table.Root>
    </Block.Root>
  ) : null;
};
