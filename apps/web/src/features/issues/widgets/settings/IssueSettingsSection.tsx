import { useLingui } from "@lingui/react/macro";
import { List, Section, Select, Skeleton } from "@openperf/deft";
import { useQuery } from "@tanstack/react-query";

import { useOrganizationRole } from "@/features/organizations/hooks";
import { getErrorMessage, integrationTeamsOptions } from "@/libs/api";

import { useIssueUpdateSettings } from "../../hooks";
import type { IssueIntegration } from "../../types";

interface IssueSettingsSectionProps {
  integration: IssueIntegration;
}

export const IssueSettingsSection = ({ integration }: IssueSettingsSectionProps) => {
  const { t, i18n } = useLingui();
  const role = useOrganizationRole();
  const teams = useQuery(integrationTeamsOptions({ path: { id: integration.id } }));
  const update = useIssueUpdateSettings(integration.id);
  const NO_DEFAULT_TEAM = "";
  const teamItems = [
    { value: NO_DEFAULT_TEAM, label: t`No default` },
    ...(teams.data ?? []).map((team) => ({ value: team.id, label: `${team.name} (${team.key})` })),
  ];

  return (
    <Section.Root>
      <Section.Header>
        <Section.Title>{t`Settings`}</Section.Title>
      </Section.Header>
      <List.Root>
        <List.Field
          description={
            teams.isError
              ? t`Could not load teams: ${getErrorMessage(teams.error, i18n)}`
              : undefined
          }
          htmlFor={`issue-default-team-${integration.id}`}
          label={t`Default team`}
          layout="wrap"
        >
          {teams.isPending ? (
            <Skeleton.Root className="h-control-lg w-full" />
          ) : (
            <Select.Root
              disabled={!role.canManage || teams.isError || update.isPending}
              items={teamItems}
              onValueChange={(next: null | string) =>
                next && update.mutate({ defaultTeamId: next === NO_DEFAULT_TEAM ? null : next })
              }
              value={
                teams.data?.some((team) => team.id === integration.settings.defaultTeamId)
                  ? (integration.settings.defaultTeamId ?? NO_DEFAULT_TEAM)
                  : NO_DEFAULT_TEAM
              }
            >
              <Select.Trigger
                className="w-full justify-between"
                id={`issue-default-team-${integration.id}`}
                variant="field"
              />
              <Select.Content>
                {teamItems.map((item) => (
                  <Select.Item key={item.value} value={item.value}>
                    {item.label}
                  </Select.Item>
                ))}
              </Select.Content>
            </Select.Root>
          )}
        </List.Field>
      </List.Root>
    </Section.Root>
  );
};
