import { Link } from "@tanstack/react-router";

import type { Platform } from "@/libs/api";

import { getTransactionList } from "./getTransactionList";

interface BuildTransactionLinkParams {
  name: string;
  op?: string | undefined;
  platform: Platform;
  projectId?: string | undefined;
}

export const buildTransactionLink = ({
  name,
  platform,
  op,
  projectId,
}: BuildTransactionLinkParams) => (
  <Link
    from="/$organizationSlug"
    search={{ name, op, projectIds: projectId ? [projectId] : undefined }}
    to={getTransactionList(platform).detail}
  />
);
