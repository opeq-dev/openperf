import { Trans } from "@lingui/react/macro";
import { Breadcrumb } from "@openperf/deft";
import { Link } from "@tanstack/react-router";

import type { ReplaySummary } from "@/libs/api";

import { ReplayUser } from "../../components";

interface ReplayHeaderProps {
  replay: Pick<ReplaySummary, "user">;
}

export const ReplayHeader = ({ replay }: ReplayHeaderProps) => (
  <Breadcrumb.Root>
    <Breadcrumb.Item render={<Link from="/$organizationSlug" to="/$organizationSlug/replays" />}>
      <Trans>Replays</Trans>
    </Breadcrumb.Item>
    <Breadcrumb.Separator />
    <Breadcrumb.Current>
      <span className="flex min-w-0 items-center gap-2">
        <ReplayUser size="lg" user={replay.user} />
      </span>
    </Breadcrumb.Current>
  </Breadcrumb.Root>
);
