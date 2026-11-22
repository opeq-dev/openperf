import { useLingui } from "@lingui/react/macro";
import { Waterfall } from "@openperf/deft";
import { unique } from "radashi";

import { ProjectAvatar } from "@/components/project-avatar";
import type { ProjectSummary, TraceDetail } from "@/libs/api";
import { formatDuration } from "@/libs/format";
import { platformLabels } from "@/libs/vocabulary";

import { getProjectSegments } from "../../libs";

interface TraceProjectsProps {
  projects: readonly ProjectSummary[];
  trace: TraceDetail;
}

export const TraceProjects = ({ projects, trace }: TraceProjectsProps) => {
  const { i18n } = useLingui();
  const segments = getProjectSegments(trace.spans);
  const sources = unique(segments, (segment) => segment.source).map((segment) => ({
    key: segment.source,
    platform: segment.platform,
    project: projects.find((project) => project.id === segment.projectId),
  }));
  const firstError = trace.errors.toSorted(
    (left, right) => Date.parse(left.timestamp) - Date.parse(right.timestamp),
  )[0];

  return (
    <div className="flex flex-col gap-1.5">
      <Waterfall.Summary
        errorAt={
          firstError ? Date.parse(firstError.timestamp) - Date.parse(trace.startTime) : undefined
        }
        segments={segments.map((segment) => ({
          duration: segment.duration,
          id: segment.id,
          tone: sources.find((source) => source.key === segment.source)?.project?.color,
        }))}
      />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-body-md text-muted">
        {sources.map((source) => (
          <span className="inline-flex items-center gap-1.5" key={source.key}>
            {source.project && <ProjectAvatar project={source.project} size="xs" />}
            {source.project?.name}{" "}
            {sources.filter((item) => item.project === source.project).length > 1 &&
              `${platformLabels[source.platform]} `}
            {formatDuration(
              segments
                .filter((segment) => segment.source === source.key)
                .reduce((sum, segment) => sum + segment.duration, 0),
              i18n,
            )}
          </span>
        ))}
      </div>
    </div>
  );
};
