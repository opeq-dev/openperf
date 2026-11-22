import { Trans, useLingui } from "@lingui/react/macro";

import { DangerZone, DangerZoneItem } from "@/components/danger-zone";
import { useOrganizationRole } from "@/features/organizations/hooks";
import { useOrganization } from "@/providers/organization-provider";

import { useOrganizationDelete, useOrganizationLeave } from "../../hooks";

export const OrganizationDangerZone = () => {
  const { t } = useLingui();
  const { organization } = useOrganization();
  const role = useOrganizationRole();
  const leave = useOrganizationLeave();
  const remove = useOrganizationDelete();

  return (
    <DangerZone>
      <DangerZoneItem
        action={<Trans>Leave</Trans>}
        confirm={{
          title: t`Leave ${organization.name}?`,
          description: t`You lose access to its projects. An owner or admin has to invite you again.`,
          confirmLabel: t`Leave`,
        }}
        description={t`You'll need a new invitation to return.`}
        label={t`Leave organization`}
        onConfirm={() => leave.mutate(organization.id)}
        pending={leave.isPending}
      />
      {role.isOwner && (
        <DangerZoneItem
          action={<Trans>Delete</Trans>}
          confirm={{
            title: t`Delete ${organization.name}?`,
            description: t`Its projects, DSNs, releases, API tokens and members are deleted. Ingesting with its DSNs stops right away. This can't be undone.`,
            expected: organization.slug,
            confirmLabel: t`Delete organization`,
          }}
          description={t`Deletes all its data. This can't be undone.`}
          label={t`Delete organization`}
          onConfirm={() => remove.mutate(organization.id)}
          pending={remove.isPending}
        />
      )}
    </DangerZone>
  );
};
