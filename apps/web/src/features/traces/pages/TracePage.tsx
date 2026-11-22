import { HotkeysProvider } from "@tanstack/react-hotkeys";
import { useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";

import { PageLayout } from "@/components/page-layout";
import { useAppHotkey } from "@/hooks";
import { traceFindOneOptions } from "@/libs/api";

import {
  TraceErrors,
  TraceHeader,
  TraceLogs,
  TraceSidebar,
  TraceSpans,
  TraceToolbar,
} from "../widgets";

const route = getRouteApi("/$organizationSlug/_app/traces/$traceId");

export const TracePage = () => {
  const { traceId } = route.useParams();
  const search = route.useSearch();
  const navigate = route.useNavigate();

  const { data: trace } = useSuspenseQuery(
    traceFindOneOptions({ path: { traceId }, query: { projectIds: search.projectIds } }),
  );

  const root = trace.spans.find((span) => span.isRoot) ?? trace.spans[0];
  const selected = trace.spans.find((span) => span.spanId === search.span);

  useAppHotkey({
    id: "trace.clearSpan",
    enabled: Boolean(selected),
    onTrigger: () =>
      void navigate({ search: (prev) => ({ ...prev, span: undefined }), replace: true }),
  });

  return (
    <HotkeysProvider scope="trace">
      <PageLayout
        aside={<TraceSidebar root={root} trace={trace} />}
        header={<TraceHeader root={root} />}
        key={traceId}
        toolbar={<TraceToolbar selected={selected} trace={trace} />}
      >
        <TraceSpans
          onSelect={(spanId) =>
            void navigate({
              search: (prev) => ({ ...prev, span: spanId === prev.span ? undefined : spanId }),
              replace: true,
            })
          }
          selectedSpanId={selected?.spanId}
          trace={trace}
        />
        <TraceErrors errors={trace.errors} />
        <TraceLogs trace={trace} />
      </PageLayout>
    </HotkeysProvider>
  );
};
