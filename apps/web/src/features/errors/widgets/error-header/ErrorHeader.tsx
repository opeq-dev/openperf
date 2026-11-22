import { Trans } from "@lingui/react/macro";
import { Breadcrumb } from "@openperf/deft";
import { Link } from "@tanstack/react-router";

import type { ErrorGroupDetail } from "@/libs/api";

interface ErrorHeaderProps {
  error: Pick<ErrorGroupDetail, "type">;
}

export const ErrorHeader = ({ error }: ErrorHeaderProps) => (
  <Breadcrumb.Root>
    <Breadcrumb.Item render={<Link from="/$organizationSlug" to="/$organizationSlug/errors" />}>
      <Trans>Errors</Trans>
    </Breadcrumb.Item>
    <Breadcrumb.Separator />
    <Breadcrumb.Current title={error.type}>{error.type}</Breadcrumb.Current>
  </Breadcrumb.Root>
);
