import { useLingui } from "@lingui/react";

import { formatDateTime, formatTimeZoneName, formatTimeZoneOffset } from "@/libs/format";
import { useDateTimeOptions } from "@/providers/preferences-provider";

interface TimestampDetailsProps {
  date: Date;
}

export const TimestampDetails = ({ date }: TimestampDetailsProps) => {
  const { i18n } = useLingui();
  const dateTime = useDateTimeOptions();

  return (
    <>
      <time className="block whitespace-nowrap tabular-nums" dateTime={date.toISOString()}>
        {formatDateTime({
          value: date,
          locale: i18n.locale,
          hourCycle: dateTime.hourCycle,
          timeZone: dateTime.timeZone,
          fractionalSecondDigits: 3,
        })}
      </time>
      <span className="block wrap-anywhere text-muted">
        {formatTimeZoneName({ value: date, locale: i18n.locale, timeZone: dateTime.timeZone })},{" "}
        {formatTimeZoneOffset({ value: date, locale: i18n.locale, timeZone: dateTime.timeZone })}
      </span>
    </>
  );
};
