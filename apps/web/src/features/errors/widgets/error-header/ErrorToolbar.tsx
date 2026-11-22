import { useLingui } from "@lingui/react/macro";
import { Button, Dialog, Menu, useCopy } from "@openperf/deft";
import { IconDots } from "@tabler/icons-react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { PageLayoutBack } from "@/components/page-layout";
import { useIssueIntegrations } from "@/features/issues/hooks";
import { useDetailHotkeys } from "@/hooks";
import type { ErrorGroupDetail } from "@/libs/api";

import { CreateIssueDialog, ErrorMenu } from "../../components";
import { useErrorIssueManager } from "../../hooks";

interface ErrorToolbarProps {
  error: ErrorGroupDetail;
}

export const ErrorToolbar = ({ error }: ErrorToolbarProps) => {
  const { t } = useLingui();
  const { canCreate, canUnlink, unlink } = useErrorIssueManager(error);
  const { data: integrations } = useIssueIntegrations();
  const [menu] = useState(() => Menu.createHandle());
  const [issueDialog] = useState(() => Dialog.createHandle());
  const copy = useCopy();
  const navigate = useNavigate();
  const copyLink = () =>
    copy(window.location.href, {
      title: t`Link copied`,
      description: t`Paste it to share this error.`,
    });

  useDetailHotkeys({
    onBack: () => void navigate({ from: "/$organizationSlug", to: "/$organizationSlug/errors" }),
    onCopyLink: copyLink,
  });

  return (
    <header className="flex items-center justify-between gap-2">
      <PageLayoutBack render={<Link from="/$organizationSlug" to="/$organizationSlug/errors" />} />

      <Menu.Trigger
        handle={menu}
        render={
          <Button.Root aria-label={t`More actions`} shape="square" size="sm" variant="ghost" />
        }
      >
        <IconDots />
      </Menu.Trigger>

      <ErrorMenu
        handle={menu}
        issue={{
          canCreate,
          canUnlink,
          dialog: issueDialog,
          unlink: () => unlink.mutate(),
        }}
        onCopyLink={copyLink}
      />
      {canCreate && integrations && (
        <CreateIssueDialog error={error} handle={issueDialog} integrations={integrations} />
      )}
    </header>
  );
};
