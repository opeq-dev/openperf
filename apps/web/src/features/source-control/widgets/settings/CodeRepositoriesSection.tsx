import { Trans, useLingui } from "@lingui/react/macro";
import { Button, Empty, List, Section } from "@openperf/deft";
import { IconArrowUpRight, IconRefresh } from "@tabler/icons-react";
import { useSuspenseQuery } from "@tanstack/react-query";

import { useOrganizationRole } from "@/features/organizations/hooks";
import { integrationRepositoriesOptions } from "@/libs/api";

import { useIntegrationSyncRepositories } from "../../hooks";
import type { CodeIntegration } from "../../types";

interface CodeRepositoriesSectionProps {
  integration: CodeIntegration;
}

export const CodeRepositoriesSection = ({ integration }: CodeRepositoriesSectionProps) => {
  const { t } = useLingui();
  const role = useOrganizationRole();

  const repositories = useSuspenseQuery(
    integrationRepositoriesOptions({ path: { id: integration.id } }),
  );

  const sync = useIntegrationSyncRepositories(integration.id);

  return (
    <Section.Root>
      <Section.Header>
        <Section.Title>{t`Repositories`}</Section.Title>
        {role.canManage && (
          <Section.Actions>
            <Button.Root loading={sync.isPending} onClick={() => sync.mutate()} size="sm">
              <IconRefresh />
              <Trans>Sync</Trans>
            </Button.Root>
          </Section.Actions>
        )}
      </Section.Header>
      <List.Root>
        {repositories.data.length === 0 ? (
          <List.Empty>
            <Empty.Title>{t`No repositories`}</Empty.Title>
            <Empty.Description>
              {t`Give the app access to repositories on GitHub, then sync.`}
            </Empty.Description>
          </List.Empty>
        ) : (
          repositories.data.map((repository) => (
            <List.Item
              key={repository.id}
              render={
                <a
                  aria-label={t`Open ${repository.name} on GitHub`}
                  href={repository.url}
                  rel="noreferrer"
                  target="_blank"
                />
              }
            >
              <List.Header>
                <List.Label>{repository.name}</List.Label>
                <List.Description>{repository.defaultBranch}</List.Description>
              </List.Header>
              <List.Icon>
                <IconArrowUpRight />
              </List.Icon>
            </List.Item>
          ))
        )}
      </List.Root>
    </Section.Root>
  );
};
