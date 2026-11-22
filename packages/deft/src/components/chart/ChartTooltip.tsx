import { useLingui } from "@lingui/react/macro";
import { type ReactNode, use, useId } from "react";

import { cn } from "../../libs/tailwind";
import { ChartContext } from "./ChartContext";
import { ChartTooltipVisual } from "./ChartTooltipVisual";
import { formatChartValue, handleChartTooltipKeyDown } from "./libs";
import type { ChartDatum, ChartSeries } from "./types";

export interface ChartTooltipProps {
  formatTime: (time: number) => ReactNode;
  formatValue?: (value: number) => ReactNode;
  onSelect?: (index: number) => void;
  series: ChartTooltipSeries[];
}

export interface ChartTooltipSeries extends ChartSeries {
  dot?: boolean;
  formatValue?: (value: number) => ReactNode;
  note?: (datum: ChartDatum) => ReactNode;
}

export const ChartTooltip = ({ formatTime, formatValue, onSelect, series }: ChartTooltipProps) => {
  const { i18n, t } = useLingui();
  const { band, data, hoverIndex, setHoverIndex, width, x, y } = use(ChartContext);
  const id = useId();
  const activeIndex =
    hoverIndex !== null &&
    Number.isInteger(hoverIndex) &&
    hoverIndex >= 0 &&
    hoverIndex < data.length
      ? hoverIndex
      : null;
  const datum = activeIndex === null ? undefined : data[activeIndex];
  const left = activeIndex === null ? 0 : x(activeIndex);
  const format =
    formatValue ?? ((value: number) => new Intl.NumberFormat(i18n.locale).format(value));

  return (
    <fieldset
      aria-label={t`Chart data`}
      className={cn(
        "absolute inset-0 m-0 min-w-0 border-0 p-0 outline-none",
        "focus-within:ring-2",
        "focus-within:ring-accent",
        "focus-within:ring-inset",
        onSelect && "cursor-pointer",
      )}
      data-slot="chart-tooltip"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setHoverIndex(null);
        }
      }}
      onClick={() => {
        if (activeIndex !== null) {
          onSelect?.(activeIndex);
        }
      }}
      onFocus={() => {
        if (activeIndex === null && data.length > 0) {
          setHoverIndex(0);
        }
      }}
      onKeyDown={(event) => {
        handleChartTooltipKeyDown(event, {
          activeIndex,
          dataLength: data.length,
          onSelect,
          setHoverIndex,
        });
      }}
      onPointerLeave={(event) => {
        if (!event.currentTarget.contains(document.activeElement)) {
          setHoverIndex(null);
        }
      }}
      onPointerMove={(event) => {
        const offset = event.clientX - event.currentTarget.getBoundingClientRect().left;

        if (data.length === 0 || !Number.isFinite(band) || band <= 0 || !Number.isFinite(offset)) {
          setHoverIndex(null);
          return;
        }

        setHoverIndex(Math.min(Math.max(Math.floor(offset / band), 0), data.length - 1));
      }}
      role="radiogroup"
    >
      {data.map((item, index) => (
        <label className="pointer-events-none sr-only" key={item.time}>
          <input
            checked={activeIndex === index}
            name={id}
            onChange={() => {
              setHoverIndex(index);
            }}
            type="radio"
          />
          <span>{formatTime(item.time)}</span>
          {series.map((entry) => (
            <span className="flex gap-2" key={entry.key}>
              <span>{entry.label}</span>
              {entry.note && <span>{entry.note(item)}</span>}
              <span>{formatChartValue(item[entry.key], entry.formatValue ?? format)}</span>
            </span>
          ))}
        </label>
      ))}
      {datum && (
        <ChartTooltipVisual
          datum={datum}
          formatTime={formatTime}
          formatValue={format}
          left={left}
          series={series}
          width={width}
          y={y}
        />
      )}
    </fieldset>
  );
};
