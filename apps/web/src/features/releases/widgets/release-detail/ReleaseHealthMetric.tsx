import { Trans, useLingui } from "@lingui/react/macro";
import { Property, Skeleton } from "@openperf/deft";

import { EmptyValue } from "@/components/empty-value";
import type { ReleaseHealth } from "@/libs/api";
import { cn } from "@/libs/tailwind";

import { getStatDelta } from "../../libs";
import type { ReleaseMetric } from "./types";

interface ReleaseHealthMetricProps {
  metric: ReleaseMetric;
  total: ReleaseHealth["total"] | undefined;
}

export const ReleaseHealthMetric = ({ metric, total }: ReleaseHealthMetricProps) => {
  const { i18n } = useLingui();
  const current = total ? metric.pick(total.current) : null;
  const delta =
    current === null
      ? undefined
      : getStatDelta({
          i18n,
          current,
          previous: total?.previous ? metric.pick(total.previous) : null,
          format: metric.format,
          lowerIsBetter: metric.lowerIsBetter,
        });

  return (
    <Property.Root
      icon={metric.icon}
      meta={
        delta && (
          <span className={cn(delta.worse && "text-warning")}>
            <Trans>
              {delta.text}
              <span className="sr-only"> vs previous release</span>
            </Trans>
          </span>
        )
      }
    >
      {total ? (
        metric.render(
          current === null ? (
            <EmptyValue />
          ) : (
            (metric.renderValue?.(current) ?? metric.format(current))
          ),
        )
      ) : (
        <Skeleton.Root className="h-3.5 w-28" />
      )}
    </Property.Root>
  );
};
