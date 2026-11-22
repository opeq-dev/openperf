import { Trans, useLingui } from "@lingui/react/macro";
import { Callout, Stat } from "@openperf/deft";
import { Link } from "@tanstack/react-router";

import { AttributeTree } from "@/features/attributes/components";
import type { Span, TraceDetail } from "@/libs/api";
import { convertNsToMs, formatDuration, formatSigned } from "@/libs/format";
import { cn } from "@/libs/tailwind";
import { handledStateLabels, spanStatusLabels } from "@/libs/vocabulary";

import { getSelfTime } from "../../libs";

interface SpanDetailsProps {
  span: Span;
  trace: Pick<TraceDetail, "errors" | "spans" | "startTime">;
}

export const SpanDetails = ({ span, trace }: SpanDetailsProps) => {
  const { t, i18n } = useLingui();
  const error = trace.errors.find((item) => item.spanId === span.spanId);
  const format = (milliseconds: number) => formatDuration(milliseconds, i18n);
  const attributes = { ...span.resourceAttributes, ...span.attributes };

  return (
    <>
      <Stat.Group>
        <Stat.Root>
          <Stat.Label>{t`Duration`}</Stat.Label>
          <Stat.Value>{format(convertNsToMs(span.durationNs))}</Stat.Value>
        </Stat.Root>
        <Stat.Root>
          <Stat.Label>{t`Start`}</Stat.Label>
          <Stat.Value>
            {formatSigned({
              value: Date.parse(span.startTime) - Date.parse(trace.startTime),
              format,
              i18n,
            })}
          </Stat.Value>
        </Stat.Root>
        <Stat.Root>
          <Stat.Label>{t`Self time`}</Stat.Label>
          <Stat.Value>{format(getSelfTime({ span, spans: trace.spans }))}</Stat.Value>
        </Stat.Root>
        <Stat.Root>
          <Stat.Label>{t`Status`}</Stat.Label>
          <Stat.Value className={cn(span.status === "error" && "text-danger")}>
            {spanStatusLabels[span.status]}
          </Stat.Value>
        </Stat.Root>
      </Stat.Group>
      {error && (
        <Callout.Root tone="danger">
          <Callout.Title>{error.type}</Callout.Title>
          <span>{error.message}</span>
          <span className="flex items-center gap-2 text-body-md text-muted">
            {error.handled !== null && handledStateLabels[error.handled ? "handled" : "unhandled"]}
            {error.groupId && (
              <Link
                from="/$organizationSlug"
                params={{ id: error.groupId }}
                to="/$organizationSlug/errors/$id"
              >
                <Trans>Open error</Trans>
              </Link>
            )}
          </span>
        </Callout.Root>
      )}
      {Object.keys(attributes).length > 0 && <AttributeTree attributes={attributes} />}
    </>
  );
};
