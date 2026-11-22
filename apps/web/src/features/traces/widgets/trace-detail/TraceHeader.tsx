import { Trans } from "@lingui/react/macro";
import { Breadcrumb } from "@openperf/deft";
import { Link } from "@tanstack/react-router";

import type { Span } from "@/libs/api";

interface TraceHeaderProps {
  root: Span | undefined;
}

export const TraceHeader = ({ root }: TraceHeaderProps) => {
  const title = [root?.transaction, root?.name].find(Boolean);

  return (
    <Breadcrumb.Root>
      <Breadcrumb.Item render={<Link from="/$organizationSlug" to="/$organizationSlug/traces" />}>
        <Trans>Traces</Trans>
      </Breadcrumb.Item>
      <Breadcrumb.Separator />
      <Breadcrumb.Current title={title}>{title ?? <Trans>Trace</Trans>}</Breadcrumb.Current>
    </Breadcrumb.Root>
  );
};
