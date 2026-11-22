import type { QueryClient } from "@tanstack/react-query";

import { auditLogFindEventsInfiniteOptions } from "@/libs/api";
import { preloadOrganizationQueries } from "@/libs/organization";
import { cursorPaging } from "@/libs/react-query";

import type { AuditLogSearch } from "../api";
import { AUDIT_PAGE_SIZE } from "../constants";
import { toAuditEventQuery } from "./toAuditEventQuery";

interface PreloadAuditLogParams {
  context: { activeOrganizationId: null | string; queryClient: QueryClient };
  search: AuditLogSearch;
}

export const preloadAuditLog = async ({ context, search }: PreloadAuditLogParams) => {
  const now = Date.now();

  await preloadOrganizationQueries({
    context,
    load: (queryClient) => [
      queryClient.infiniteQuery({
        ...auditLogFindEventsInfiniteOptions({
          query: { ...toAuditEventQuery({ now, search }), limit: AUDIT_PAGE_SIZE },
        }),
        ...cursorPaging,
      }),
    ],
  });

  return { now };
};
