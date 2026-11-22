import { useLingui } from "@lingui/react/macro";
import { useCopy } from "@openperf/deft";
import { Link, useNavigate } from "@tanstack/react-router";

import { PageLayoutBack } from "@/components/page-layout";
import { useDetailHotkeys } from "@/hooks";
import type { Span, TraceDetail } from "@/libs/api";

import { TraceMenu } from "./TraceMenu";

interface TraceToolbarProps {
  selected: Span | undefined;
  trace: Pick<TraceDetail, "traceId">;
}

export const TraceToolbar = ({ selected, trace }: TraceToolbarProps) => {
  const { t } = useLingui();
  const copy = useCopy();
  const navigate = useNavigate();
  const copyLink = () =>
    copy(window.location.href, {
      title: t`Link copied`,
      description: t`Paste it to share this trace.`,
    });

  useDetailHotkeys({
    onBack: () => void navigate({ from: "/$organizationSlug", to: "/$organizationSlug/traces" }),
    onCopyLink: copyLink,
  });

  return (
    <header className="flex items-center justify-between gap-2">
      <PageLayoutBack render={<Link from="/$organizationSlug" to="/$organizationSlug/traces" />} />
      <TraceMenu onCopyLink={copyLink} span={selected} trace={trace} />
    </header>
  );
};
