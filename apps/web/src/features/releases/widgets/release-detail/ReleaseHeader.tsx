import { Trans } from "@lingui/react/macro";
import { Breadcrumb } from "@openperf/deft";
import { Link } from "@tanstack/react-router";

import type { ReleaseDetail } from "@/libs/api";

interface ReleaseHeaderProps {
  release: Pick<ReleaseDetail, "version">;
}

export const ReleaseHeader = ({ release }: ReleaseHeaderProps) => (
  <Breadcrumb.Root>
    <Breadcrumb.Item render={<Link from="/$organizationSlug" to="/$organizationSlug/releases" />}>
      <Trans>Releases</Trans>
    </Breadcrumb.Item>
    <Breadcrumb.Separator />
    <Breadcrumb.Current title={release.version}>{release.version}</Breadcrumb.Current>
  </Breadcrumb.Root>
);
