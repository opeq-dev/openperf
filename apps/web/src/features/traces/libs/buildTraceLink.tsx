import { Link } from "@tanstack/react-router";

interface BuildTraceLinkParams {
  spanId?: string;
  traceId: string;
}

export const buildTraceLink = ({ spanId, traceId }: BuildTraceLinkParams) => (
  <Link
    from="/$organizationSlug"
    params={{ traceId }}
    search={spanId ? { span: spanId } : {}}
    to="/$organizationSlug/traces/$traceId"
  />
);
