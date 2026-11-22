import { useLingui } from "@lingui/react/macro";
import { Button } from "@openperf/deft";
import { IconHistory } from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";

interface AuditLogLinkProps {
  actorId: string;
}

export const AuditLogLink = ({ actorId }: AuditLogLinkProps) => {
  const { t } = useLingui();

  return (
    <Button.Root
      aria-label={t`Open in the audit log`}
      render={
        <Link
          from="/$organizationSlug"
          search={{ actorId }}
          to="/$organizationSlug/settings/organization/audit"
        />
      }
      shape="square"
      size="sm"
      variant="ghost"
    >
      <IconHistory />
    </Button.Root>
  );
};
