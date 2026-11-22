import { useLingui } from "@lingui/react/macro";
import { Waterfall } from "@openperf/deft";
import { Fragment, useState } from "react";

import { ProjectAvatar } from "@/components/project-avatar";
import { useAppHotkey } from "@/hooks";
import type { ProjectSummary, TraceDetail } from "@/libs/api";
import { formatDuration } from "@/libs/format";

import {
  getAdjacentRowId,
  getSpanMarkers,
  getVisibleWaterfallRows,
  toWaterfallRows,
} from "../../libs";
import { SpanDetails } from "./SpanDetails";

interface TraceTreeProps {
  onSelect: (spanId: string) => void;
  projects: readonly ProjectSummary[];
  ruler?: boolean;
  selectedSpanId: string | undefined;
  showDetails?: boolean;
  trace: TraceDetail;
}

export const TraceTree = ({
  onSelect,
  projects,
  ruler = true,
  selectedSpanId,
  showDetails = false,
  trace,
}: TraceTreeProps) => {
  const { t, i18n } = useLingui();
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(() => new Set());
  const markers = getSpanMarkers(trace);
  const detailed = showDetails
    ? trace.spans.find((span) => span.spanId === selectedSpanId)
    : undefined;
  const format = (milliseconds: number) => formatDuration(milliseconds, i18n);
  const rows = getVisibleWaterfallRows(toWaterfallRows(trace), collapsed);

  const selectAdjacent = (step: -1 | 1) => {
    const spanId = getAdjacentRowId({ rows, selectedId: selectedSpanId, step });

    if (spanId) {
      onSelect(spanId);
    }
  };

  useAppHotkey({ id: "trace.nextSpan", enabled: showDetails, onTrigger: () => selectAdjacent(1) });
  useAppHotkey({
    id: "trace.previousSpan",
    enabled: showDetails,
    onTrigger: () => selectAdjacent(-1),
  });

  const toggle = (spanId: string) => {
    const next = new Set(collapsed);

    if (next.has(spanId)) {
      next.delete(spanId);
    } else {
      next.add(spanId);
    }

    setCollapsed(next);
  };

  return (
    <Waterfall.Root aria-label={t`Spans`} duration={trace.durationMs} nameWidth={320}>
      {ruler && <Waterfall.Ruler formatDuration={format} />}
      {rows.map((row) => {
        const project = projects.find((item) => item.id === row.projectId);
        const depthTone = row.depth === 0 ? "root" : "child";

        return (
          <Fragment key={row.id}>
            <Waterfall.Row
              depth={row.depth}
              duration={row.duration}
              expanded={row.hasChildren ? !collapsed.has(row.id) : undefined}
              label={format(row.duration)}
              leading={project ? <ProjectAvatar project={project} /> : undefined}
              markers={markers.get(row.id)}
              name={row.name}
              onSelect={() => onSelect(row.id)}
              onToggle={() => toggle(row.id)}
              selected={row.id === selectedSpanId}
              start={row.start}
              tone={row.failed ? "failing" : depthTone}
            />
            {detailed?.spanId === row.id && (
              <Waterfall.Details depth={row.depth}>
                <SpanDetails span={detailed} trace={trace} />
              </Waterfall.Details>
            )}
          </Fragment>
        );
      })}
    </Waterfall.Root>
  );
};
