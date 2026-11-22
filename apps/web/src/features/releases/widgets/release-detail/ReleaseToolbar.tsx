import { useLingui } from "@lingui/react/macro";
import { useCopy } from "@openperf/deft";
import { Link, useNavigate } from "@tanstack/react-router";

import { PageLayoutBack } from "@/components/page-layout";
import { useDetailHotkeys } from "@/hooks";
import type { ReleaseDetail } from "@/libs/api";

import type { ReleaseDeletion } from "../../hooks";
import { ReleaseActionsMenu } from "../release-actions";

interface ReleaseToolbarProps {
  deletion: ReleaseDeletion;
  release: ReleaseDetail;
}

export const ReleaseToolbar = ({ deletion, release }: ReleaseToolbarProps) => {
  const { t } = useLingui();
  const copy = useCopy();
  const navigate = useNavigate();
  const copyLink = () =>
    copy(window.location.href, {
      title: t`Link copied`,
      description: t`Paste it to share this release.`,
    });

  useDetailHotkeys({
    onBack: () => void navigate({ from: "/$organizationSlug", to: "/$organizationSlug/releases" }),
    onCopyLink: copyLink,
  });

  return (
    <header className="flex items-center justify-between gap-2">
      <PageLayoutBack
        render={<Link from="/$organizationSlug" to="/$organizationSlug/releases" />}
      />
      <ReleaseActionsMenu deletion={deletion} onCopyLink={copyLink} release={release} />
    </header>
  );
};
