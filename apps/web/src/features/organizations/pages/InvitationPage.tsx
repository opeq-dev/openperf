import { Trans, useLingui } from "@lingui/react/macro";
import { Avatar, Badge, Button, Field, Input, List, Standalone } from "@openperf/deft";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi, useNavigate, useRouteContext } from "@tanstack/react-router";
import { type SubmitEvent, useState } from "react";

import { getMemberRoleLabel } from "@/features/settings/libs";
import { readHost } from "@/functions/isomorphic";
import { StandaloneLayout } from "@/widgets/standalone-layout";

import { invitationQueryOptions } from "../api";
import { useInvitationAccept, useInvitationReject } from "../hooks";
import { InvitationPageFallback } from "./InvitationPageFallback";

const route = getRouteApi("/invite/$invitationId");

const InvitationDetails = () => {
  const navigate = useNavigate();
  const { invitationId } = route.useParams();
  const invitation = useSuspenseQuery(invitationQueryOptions(invitationId));
  const accept = useInvitationAccept();
  const reject = useInvitationReject();
  const accepting = accept.isPending || accept.isSuccess;
  const rejecting = reject.isPending || reject.isSuccess;
  const { i18n, t } = useLingui();
  const { session } = useRouteContext({ from: "__root__" });
  const [askUserName] = useState(() => !session?.user.name.trim());
  const [userName, setUserName] = useState("");

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    accept.mutate({ invitationId, userName: askUserName ? userName.trim() : undefined });
  };

  return (
    <StandaloneLayout>
      <Standalone.Heading
        description={t`${invitation.data.inviterEmail} invited you to join the team.`}
        title={t`Join ${invitation.data.organizationName}`}
      />
      <List.Root className="bg-default">
        <List.Item>
          <List.Icon shape="circle" variant="tile">
            <Avatar.Root alt={invitation.data.organizationName} tone="inverse">
              {invitation.data.organizationName.charAt(0).toUpperCase()}
            </Avatar.Root>
          </List.Icon>
          <List.Header>
            <List.Label>{invitation.data.organizationName}</List.Label>
            <List.Description>{`${readHost()}/${invitation.data.organizationSlug}`}</List.Description>
          </List.Header>
          <Badge.Root>{getMemberRoleLabel(invitation.data.role, i18n)}</Badge.Root>
        </List.Item>
      </List.Root>
      <form className="flex flex-col gap-3.5" onSubmit={submit}>
        {askUserName && (
          <Field.Root>
            <Field.Label htmlFor="invitation-user-name">
              <Trans>Your name</Trans>
            </Field.Label>
            <Input.Root
              autoComplete="name"
              id="invitation-user-name"
              onChange={(event) => setUserName(event.target.value)}
              placeholder={t`Jane Doe`}
              required={true}
              value={userName}
            />
            <Field.Description>
              <Trans>Shown to your teammates.</Trans>
            </Field.Description>
          </Field.Root>
        )}
        <div className="flex flex-wrap justify-end gap-2">
          <Button.Root
            disabled={accepting}
            loading={rejecting}
            onClick={() =>
              reject.mutate(invitationId, { onSuccess: () => void navigate({ to: "/" }) })
            }
            type="button"
            variant="ghost"
          >
            <Trans>Decline</Trans>
          </Button.Root>
          <Button.Root disabled={rejecting} loading={accepting} type="submit" variant="primary">
            <Trans>Accept invitation</Trans>
          </Button.Root>
        </div>
      </form>
    </StandaloneLayout>
  );
};

export const InvitationPage = () => {
  const { errorCode } = route.useLoaderData();

  return errorCode === null ? <InvitationDetails /> : <InvitationPageFallback code={errorCode} />;
};
