import { plural } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";
import { Property } from "@openperf/deft";
import { IconBug, IconListTree, IconLogs } from "@tabler/icons-react";

import type { TraceDetail } from "@/libs/api";

interface TraceSidebarActivityProps {
  trace: Pick<TraceDetail, "errorCount" | "logCount" | "spanCount">;
}

export const TraceSidebarActivity = ({ trace }: TraceSidebarActivityProps) => {
  const { t } = useLingui();
  const errors = t`${plural(trace.errorCount, { one: "# error", other: "# errors" })}`;

  return (
    <Property.Section heading={t`Activity`}>
      <Property.Root icon={<IconListTree />}>
        {t`${plural(trace.spanCount, { one: "# span", other: "# spans" })}`}
      </Property.Root>
      {trace.errorCount > 0 ? (
        <Property.Link
          icon={<IconBug className="text-danger" />}
          render={<a aria-label={errors} href="#trace-errors" />}
        >
          {errors}
        </Property.Link>
      ) : (
        <Property.Root icon={<IconBug />}>{errors}</Property.Root>
      )}
      <Property.Root icon={<IconLogs />}>
        {t`${plural(trace.logCount, { one: "# log", other: "# logs" })}`}
      </Property.Root>
    </Property.Section>
  );
};
