import { Trans } from "@lingui/react/macro";
import { Empty, List, Section, Switch } from "@openperf/deft";
import { useSuspenseQuery } from "@tanstack/react-query";
import { alphabetical } from "radashi";

import { useOrganizationRole } from "@/features/organizations/hooks";

import { environmentsQueryOptions } from "../../api";
import { useEnvironmentSetHidden } from "../../hooks";

export const EnvironmentsSection = () => {
  const role = useOrganizationRole();
  const setHidden = useEnvironmentSetHidden();
  const environments = useSuspenseQuery(environmentsQueryOptions());
  const hidden = environments.data.hidden;

  const rows = alphabetical(
    [
      ...environments.data.environments.map((name) => ({ name, hidden: false })),
      ...hidden.map((name) => ({ name, hidden: true })),
    ],
    (row) => row.name,
  );

  return (
    <Section.Root>
      <List.Root>
        {rows.length === 0 ? (
          <List.Empty>
            <Empty.Title>
              <Trans>No environments yet</Trans>
            </Empty.Title>
            <Empty.Description>
              <Trans>Send telemetry with deployment.environment.name to see it here.</Trans>
            </Empty.Description>
          </List.Empty>
        ) : (
          rows.map((environment) => (
            <List.Item key={environment.name}>
              <List.Header>
                <List.Label htmlFor={`environment-${environment.name}`}>
                  {environment.name}
                </List.Label>
              </List.Header>
              <List.Control>
                <Switch.Root
                  checked={!environment.hidden}
                  disabled={!role.canManage || setHidden.isPending}
                  id={`environment-${environment.name}`}
                  onCheckedChange={(visible) =>
                    setHidden.mutate(
                      visible
                        ? hidden.filter((item) => item !== environment.name)
                        : [...hidden, environment.name],
                    )
                  }
                />
              </List.Control>
            </List.Item>
          ))
        )}
      </List.Root>
    </Section.Root>
  );
};
