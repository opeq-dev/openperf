import { useRender } from "@base-ui/react/use-render";
import { useLingui } from "@lingui/react";
import { Tooltip } from "@openperf/deft";

import {
  formatDate,
  formatDateTime,
  formatMediumDateTime,
  type RelativeDisplay,
} from "@/libs/format";
import { cn } from "@/libs/tailwind";
import { useDateTimeOptions } from "@/providers/preferences-provider";

import { TimestampAbsolute } from "./TimestampAbsolute";
import { TimestampDetails } from "./TimestampDetails";
import { TimestampRelative } from "./TimestampRelative";

interface TimestampProps extends useRender.ComponentProps<"time"> {
  date: Date | number | string;
  display?: "date" | "datetime" | "medium" | RelativeDisplay;
}

const formatAbsolute = {
  date: formatDate,
  datetime: formatDateTime,
  medium: formatMediumDateTime,
};

export const Timestamp = ({
  date,
  display = "datetime",
  children,
  className,
  render,
  ref,
  ...props
}: TimestampProps) => {
  const { i18n } = useLingui();
  const dateTime = useDateTimeOptions();
  const parsed = new Date(date);

  const element = useRender({
    defaultTagName: "time",
    render,
    ref,
    props: {
      ...props,
      className: cn("tabular-nums", className),
      dateTime: parsed.toISOString(),
      suppressHydrationWarning: true,
      children:
        children ??
        (display === "relative" || display === "relative-long" ? (
          <TimestampRelative display={display} time={parsed.getTime()} />
        ) : (
          <TimestampAbsolute
            display={display}
            text={formatAbsolute[display]({
              value: parsed,
              locale: i18n.locale,
              hourCycle: dateTime.hourCycle,
              timeZone: dateTime.timeZone,
            })}
          />
        )),
    },
  });

  return (
    <Tooltip.Root>
      <Tooltip.Trigger render={element} />
      <Tooltip.Content side="top">
        <TimestampDetails date={parsed} />
      </Tooltip.Content>
    </Tooltip.Root>
  );
};
