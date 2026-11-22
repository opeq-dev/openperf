import { useLingui } from "@lingui/react/macro";
import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";
import { useLoaderData, useNavigate, useSearch } from "@tanstack/react-router";
import { useIntersectionObserver } from "usehooks-ts";

import { SettingsPage } from "@/features/settings/components";
import { auditLogFindEventsInfiniteOptions } from "@/libs/api";
import { cursorPaging, getInfiniteRows } from "@/libs/react-query";

import { AUDIT_PAGE_SIZE } from "../constants";
import { toAuditEventQuery } from "../libs";
import { AuditLogFilters, AuditLogList } from "../widgets";

export const SettingsAuditPage = () => {
  const { t } = useLingui();
  const navigate = useNavigate();
  const search = useSearch({ from: "/$organizationSlug/settings/organization/audit/" });
  const { now } = useLoaderData({ from: "/$organizationSlug/settings/organization/audit/" });
  const events = useInfiniteQuery({
    ...auditLogFindEventsInfiniteOptions({
      query: { ...toAuditEventQuery({ now, search }), limit: AUDIT_PAGE_SIZE },
    }),
    ...cursorPaging,
    placeholderData: keepPreviousData,
  });
  const { rows, loadMore } = getInfiniteRows(events);

  const { ref } = useIntersectionObserver({
    rootMargin: "0px 0px 240px 0px",
    onChange: (visible) => {
      if (visible) {
        loadMore();
      }
    },
  });

  return (
    <SettingsPage
      description={t`Who changed what in the organization, from the app, the API and MCP. Kept for 90 days.`}
      title={t`Audit log`}
    >
      <AuditLogFilters
        onChange={(patch) => void navigate({ to: ".", search: (prev) => ({ ...prev, ...patch }) })}
        search={search}
      />
      <AuditLogList events={rows} />
      <div ref={ref} />
    </SettingsPage>
  );
};
