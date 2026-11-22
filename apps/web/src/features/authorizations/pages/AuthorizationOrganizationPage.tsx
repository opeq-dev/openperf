import { Trans, useLingui } from "@lingui/react/macro";
import { Badge, Button, List, Spinner, Standalone } from "@openperf/deft";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi, Link } from "@tanstack/react-router";

import { OrganizationAvatar } from "@/features/organizations/components";
import { readHost } from "@/functions/isomorphic";
import { getOrganizationListOptions, mcpSettingsFindOrganizationsOptions } from "@/libs/api";
import { StandaloneLayout } from "@/widgets/standalone-layout";

import { AUTHORIZATION_STEP_COUNT } from "../constants";
import { useAuthorizationClient, useAuthorizationContinue } from "../hooks";
import { AuthorizationBridge } from "../widgets";

const route = getRouteApi("/oauth/organization");

export const AuthorizationOrganizationPage = () => {
  const { t } = useLingui();
  const search = route.useSearch();
  const client = useAuthorizationClient(search.client_id);
  const organizations = useSuspenseQuery(getOrganizationListOptions());
  const mcpSettings = useSuspenseQuery(mcpSettingsFindOrganizationsOptions());
  const mcpEnabledIds = new Set(
    mcpSettings.data.filter((item) => item.mcpEnabled).map((item) => item.organizationId),
  );
  const proceed = useAuthorizationContinue();

  return (
    <StandaloneLayout
      header={<AuthorizationBridge clientId={search.client_id} />}
      steps={{ count: AUTHORIZATION_STEP_COUNT, current: 2 }}
    >
      <Standalone.Heading
        description={t`${client.name} will only see data from the organization you choose.`}
        title={t`Choose an organization`}
      />
      {organizations.data.length > 0 ? (
        <List.Root className="bg-default">
          {organizations.data.map((organization) => {
            const mcpEnabled = mcpEnabledIds.has(organization.id);

            return (
              <List.Item
                key={organization.id}
                onClick={() => proceed.mutate(organization.id)}
                render={
                  <button
                    aria-label={organization.name}
                    disabled={!mcpEnabled || proceed.isPending}
                    type="button"
                  />
                }
              >
                <List.Icon shape="circle" variant="tile">
                  <OrganizationAvatar organization={organization} />
                </List.Icon>
                <List.Header>
                  <List.Label>{organization.name}</List.Label>
                  <List.Description>
                    {mcpEnabled
                      ? `${readHost()}/${organization.slug}`
                      : t`Turn on MCP in Settings → API`}
                  </List.Description>
                </List.Header>
                {!mcpEnabled && (
                  <Badge.Root>
                    <Trans>MCP off</Trans>
                  </Badge.Root>
                )}
                {mcpEnabled &&
                  (proceed.isPending && proceed.variables === organization.id ? (
                    <Spinner.Root className="text-accent" />
                  ) : (
                    <List.Chevron />
                  ))}
              </List.Item>
            );
          })}
        </List.Root>
      ) : (
        <Button.Root render={<Link to="/onboarding" />} variant="primary">
          <Trans>Create an organization</Trans>
        </Button.Root>
      )}
    </StandaloneLayout>
  );
};
