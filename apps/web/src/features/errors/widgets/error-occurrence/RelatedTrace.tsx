import { Plural, Trans, useLingui } from "@lingui/react/macro";
import { Block, Skeleton } from "@openperf/deft";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";

import { TraceTree } from "@/features/traces/widgets";
import { type ErrorOccurrence, traceFindOneOptions } from "@/libs/api";
import { formatDuration } from "@/libs/format";
import { useOrganization } from "@/providers/organization-provider";

interface RelatedTraceProps {
  occurrence: Pick<ErrorOccurrence, "projectId" | "spanId" | "traceId">;
}

export const RelatedTrace = ({ occurrence }: RelatedTraceProps) => {
  const { t, i18n } = useLingui();
  const navigate = useNavigate();
  const { projects } = useOrganization();
  const traceId = occurrence.traceId;
  const trace = useQuery({
    ...traceFindOneOptions({
      path: { traceId: traceId ?? "" },
      query: { projectIds: [occurrence.projectId] },
    }),
    enabled: Boolean(traceId),
    placeholderData: keepPreviousData,
  });

  if (!traceId || trace.isError || (trace.isSuccess && trace.data.spans.length === 0)) {
    return null;
  }

  return (
    <Block.Root aria-label={t`Trace`}>
      <Block.Header>
        <Block.Title>
          <Trans>Trace</Trans>
        </Block.Title>
        {trace.data && (
          <Block.Meta>
            {trace.data.spans.find((span) => span.isRoot)?.name} ·{" "}
            {formatDuration(trace.data.durationMs, i18n)} ·{" "}
            <Plural one="# span" other="# spans" value={trace.data.spanCount} />
          </Block.Meta>
        )}
        <Block.Actions>
          <Link
            from="/$organizationSlug"
            params={{ traceId }}
            search={{ span: occurrence.spanId ?? undefined }}
            to="/$organizationSlug/traces/$traceId"
          >
            <Trans>Open trace</Trans>
          </Link>
        </Block.Actions>
      </Block.Header>
      {trace.data ? (
        <TraceTree
          onSelect={(spanId) =>
            void navigate({
              from: "/$organizationSlug",
              to: "/$organizationSlug/traces/$traceId",
              params: { traceId },
              search: { span: spanId },
            })
          }
          projects={projects}
          ruler={false}
          selectedSpanId={occurrence.spanId ?? undefined}
          trace={trace.data}
        />
      ) : (
        <Skeleton.Root className="h-24" />
      )}
    </Block.Root>
  );
};
