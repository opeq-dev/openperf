import { useLingui } from "@lingui/react/macro";
import { Waterfall } from "@openperf/deft";

import type { TraceDetail } from "@/libs/api";
import { formatDuration } from "@/libs/format";
import { cn } from "@/libs/tailwind";

import { getServiceSegments } from "../../libs";

const SERVICE_SEGMENT_CLASS_NAMES = [
  "bg-chart-trend",
  "bg-chart-line",
  "bg-chart-line-muted",
  "bg-chart-bar",
] as const;

interface TraceServicesProps {
  trace: TraceDetail;
}

export const TraceServices = ({ trace }: TraceServicesProps) => {
  const { i18n } = useLingui();
  const segments = getServiceSegments(trace.spans);
  const services = [...new Set(segments.map((segment) => segment.service))];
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
          className:
            SERVICE_SEGMENT_CLASS_NAMES[
              services.indexOf(segment.service) % SERVICE_SEGMENT_CLASS_NAMES.length
            ],
          duration: segment.duration,
          id: segment.id,
        }))}
      />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-body-md text-muted">
        {services.map((service, index) => (
          <span className="inline-flex items-center gap-1.5" key={service}>
            <span
              className={cn(
                "h-1.5 w-2.5 rounded-xs",
                SERVICE_SEGMENT_CLASS_NAMES[index % SERVICE_SEGMENT_CLASS_NAMES.length],
              )}
            />
            {service}{" "}
            {formatDuration(
              segments
                .filter((segment) => segment.service === service)
                .reduce((sum, segment) => sum + segment.duration, 0),
              i18n,
            )}
          </span>
        ))}
      </div>
    </div>
  );
};
