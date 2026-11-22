import { useLingui } from "@lingui/react/macro";
import { Chart } from "@openperf/deft";
import type { ReactNode } from "react";

import { groupReleaseRanges, type toReleaseMarkers } from "../../libs";

const RELEASE_MIN_BUCKETS = 4;

const RELEASE_CLASS_NAMES = [
  "bg-chart-ramp-1",
  "bg-chart-ramp-2",
  "bg-chart-ramp-3",
  "bg-chart-ramp-4",
  "bg-chart-ramp-5",
];

const getReleaseClassName = (index: number, count: number) =>
  RELEASE_CLASS_NAMES[
    count === 1
      ? RELEASE_CLASS_NAMES.length - 1
      : Math.round((index * (RELEASE_CLASS_NAMES.length - 1)) / (count - 1))
  ];

interface ReleaseRangesProps {
  formatTime: (time: number) => ReactNode;
  markers: ReturnType<typeof toReleaseMarkers>;
  times: number[];
}

export const ReleaseRanges = ({ formatTime, markers, times }: ReleaseRangesProps) => {
  const { i18n } = useLingui();
  const ranges = groupReleaseRanges({ minBuckets: RELEASE_MIN_BUCKETS, releases: markers, times });

  return ranges.map((range, index) => (
    <Chart.Range
      className={getReleaseClassName(index, ranges.length)}
      from={range.from}
      key={range.id}
      label={
        <div className="flex flex-col">
          <span className="font-medium">
            {new Intl.ListFormat(i18n.locale, { style: "narrow", type: "unit" }).format(
              range.versions,
            )}
          </span>
          <span className="text-muted">{formatTime(range.from)}</span>
        </div>
      }
      to={range.to}
    />
  ));
};
