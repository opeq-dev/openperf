import { Trans } from "@lingui/react/macro";
import { Link } from "@tanstack/react-router";

interface ReplayTraceLinkProps {
  spanId: null | string;
  traceId: string;
}

export const ReplayTraceLink = ({ spanId, traceId }: ReplayTraceLinkProps) => (
  <Link
    className="shrink-0"
    from="/$organizationSlug"
    onClick={(event) => event.stopPropagation()}
    params={{ traceId }}
    search={spanId ? { span: spanId } : {}}
    to="/$organizationSlug/traces/$traceId"
  >
    <Trans>Open trace</Trans>
  </Link>
);
