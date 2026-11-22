import { msg } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { Badge, Button, List, Standalone } from "@openperf/deft";
import { MCP_READ_SCOPE, MCP_WRITE_SCOPE } from "@openperf/shared";
import { IconEye, IconPencil, IconRefresh, IconUser } from "@tabler/icons-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi, useRouteContext } from "@tanstack/react-router";

import { getOrganizationListOptions } from "@/libs/api";
import { StandaloneLayout } from "@/widgets/standalone-layout";

import { AUTHORIZATION_STEP_COUNT } from "../constants";
import { useAuthorizationClient, useAuthorizationConsent } from "../hooks";
import { AuthorizationBridge } from "../widgets";

const route = getRouteApi("/oauth/consent");

const profilePermission = {
  description: msg`Your name and email address`,
  icon: IconUser,
  id: "profile",
  title: msg`See your profile`,
  write: false,
};

const permissions = {
  [MCP_READ_SCOPE]: {
    description: msg`Projects, errors, traces, logs and releases`,
    icon: IconEye,
    id: "read",
    title: msg`Read telemetry`,
    write: false,
  },
  [MCP_WRITE_SCOPE]: {
    description: msg`Resolve, ignore or reopen errors`,
    icon: IconPencil,
    id: "write",
    title: msg`Change error status`,
    write: true,
  },
  openid: profilePermission,
  profile: profilePermission,
  email: profilePermission,
  offline_access: {
    description: msg`Until you revoke access`,
    icon: IconRefresh,
    id: "offline",
    title: msg`Stay connected`,
    write: false,
  },
};

export const AuthorizationConsentPage = () => {
  const { t, i18n } = useLingui();
  const search = route.useSearch();
  const client = useAuthorizationClient(search.client_id);
  const organizations = useSuspenseQuery(getOrganizationListOptions());
  const { session } = useRouteContext({ from: "__root__" });
  const consent = useAuthorizationConsent();
  const organizationName =
    organizations.data.find(
      (organization) => organization.id === session?.session.activeOrganizationId,
    )?.name ?? t`your organization`;
  const scopes = new Set(search.scope.split(" "));
  const granted = [
    ...new Map(
      Object.entries(permissions)
        .filter(([scope]) => scopes.has(scope))
        .map(([, permission]) => [permission.id, permission]),
    ).values(),
  ];

  return (
    <StandaloneLayout
      header={<AuthorizationBridge clientId={search.client_id} />}
      steps={{ count: AUTHORIZATION_STEP_COUNT, current: 3 }}
    >
      <Standalone.Heading
        description={t`${client.name} will be able to:`}
        title={t`Allow ${client.name} to access ${organizationName}?`}
      />
      <List.Root className="bg-default">
        {granted.map((permission) => (
          <List.Item key={permission.id}>
            <List.Icon
              className={permission.write ? "bg-warning-muted text-warning ring-0" : undefined}
              variant="tile"
            >
              <permission.icon />
            </List.Icon>
            <List.Header>
              <List.Label>{i18n._(permission.title)}</List.Label>
              <List.Description>{i18n._(permission.description)}</List.Description>
            </List.Header>
            {permission.write && (
              <Badge.Root tone="warning">
                <Trans>Write</Trans>
              </Badge.Root>
            )}
          </List.Item>
        ))}
      </List.Root>
      <div className="flex justify-end gap-2">
        <Button.Root
          disabled={consent.isPending}
          loading={consent.isPending && !consent.variables}
          onClick={() => consent.mutate(false)}
          variant="ghost"
        >
          <Trans>Deny</Trans>
        </Button.Root>
        <Button.Root
          disabled={consent.isPending}
          loading={consent.isPending && consent.variables}
          onClick={() => consent.mutate(true)}
          variant="primary"
        >
          <Trans>Allow</Trans>
        </Button.Root>
      </div>
    </StandaloneLayout>
  );
};
