import { useLingui } from "@lingui/react/macro";
import { Select } from "@openperf/deft";
import { IconClock } from "@tabler/icons-react";

import type { PageQueryBuilder } from "@/libs/page-query";
import {
  getCustomRangeLabel,
  TIME_RANGE_LABELS,
  TIME_RANGES,
  type TimeRange,
} from "@/libs/time-window";
import { useDateTimeOptions } from "@/providers/preferences-provider";

interface PageTimeRangeSelectProps {
  time: PageQueryBuilder["time"];
}

export const PageTimeRangeSelect = ({ time }: PageTimeRangeSelectProps) => {
  const { i18n } = useLingui();
  const dateTime = useDateTimeOptions();

  return (
    <Select.Root
      items={TIME_RANGES.map((range) => ({
        value: range,
        label: i18n._(TIME_RANGE_LABELS[range]),
      }))}
      onValueChange={(range: null | TimeRange) => range && time.onRangeChange(range)}
      value={time.custom ? null : time.range}
    >
      <Select.Trigger
        placeholder={getCustomRangeLabel({
          from: new Date(time.from),
          to: new Date(time.to),
          now: new Date(time.to),
          locale: i18n.locale,
          hourCycle: dateTime.hourCycle,
          timeZone: dateTime.timeZone,
        })}
      >
        <IconClock />
      </Select.Trigger>
      <Select.Content align="end">
        {TIME_RANGES.map((range) => (
          <Select.Item key={range} value={range}>
            {i18n._(TIME_RANGE_LABELS[range])}
          </Select.Item>
        ))}
      </Select.Content>
    </Select.Root>
  );
};
