import { Trans, useLingui } from "@lingui/react/macro";
import { Button, KeyValue, useCopy } from "@openperf/deft";
import { IconCopy, IconListSearch, IconRoute } from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";

import type { LogEvent } from "@/libs/api";
import { cn } from "@/libs/tailwind";

interface LogRowPanelProps {
  log: LogEvent;
}

export const LogRowPanel = ({ log }: LogRowPanelProps) => {
  const { t } = useLingui();
  const copy = useCopy();
  const timestamp = Date.parse(log.timestamp);
  const TRACE_LOGS_WINDOW_MS = 15 * 60 * 1000;
  const fields = Object.entries({
    timestamp: log.timestamp,
    "service.name": log.serviceName,
    environment: log.environment,
    trace_id: log.traceId ?? "",
    span_id: log.spanId ?? "",
    scope: log.scopeName ?? "",
    ...log.resourceAttributes,
    ...log.attributes,
  }).filter(([, value]) => value !== "");

  return (
    <>
      <KeyValue.Root
        className={cn("grid gap-x-6", "grid-cols-[repeat(auto-fill,minmax(280px,1fr))]")}
        keyWidth={112}
      >
        {fields.map(([key, value]) => (
          <KeyValue.Item key={key} label={key} title={key}>
            {key === "trace_id" && log.traceId ? (
              <Link
                from="/$organizationSlug"
                params={{ traceId: log.traceId }}
                search={{ span: log.spanId ?? undefined }}
                to="/$organizationSlug/traces/$traceId"
              >
                {value}
              </Link>
            ) : (
              value
            )}
          </KeyValue.Item>
        ))}
      </KeyValue.Root>
      <div className="-ml-2 flex flex-wrap gap-0.5">
        {log.traceId && (
          <>
            <Button.Root
              render={
                <Link
                  from="/$organizationSlug"
                  params={{ traceId: log.traceId }}
                  search={{ span: log.spanId ?? undefined }}
                  to="/$organizationSlug/traces/$traceId"
                />
              }
              size="sm"
              variant="ghost"
            >
              <IconRoute />
              <Trans>Open trace</Trans>
            </Button.Root>
            <Button.Root
              render={
                <Link
                  from="/$organizationSlug"
                  search={{
                    traceId: log.traceId,
                    from: new Date(timestamp - TRACE_LOGS_WINDOW_MS).toISOString(),
                    to: new Date(timestamp + TRACE_LOGS_WINDOW_MS).toISOString(),
                  }}
                  to="/$organizationSlug/logs"
                />
              }
              size="sm"
              variant="ghost"
            >
              <IconListSearch />
              <Trans>Logs of this trace</Trans>
            </Button.Root>
          </>
        )}
        <Button.Root
          onClick={() =>
            copy(JSON.stringify(log, null, 2), {
              title: t`JSON copied`,
              description: t`The log is on your clipboard.`,
            })
          }
          size="sm"
          variant="ghost"
        >
          <IconCopy />
          <Trans>Copy JSON</Trans>
        </Button.Root>
      </div>
    </>
  );
};
