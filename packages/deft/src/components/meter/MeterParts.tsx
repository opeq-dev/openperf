import { useLingui } from "@lingui/react/macro";
import { type HTMLAttributes, type ReactNode, useState } from "react";

import { cn } from "../../libs/tailwind";
import { partsRampClassNames } from "./constants";
import { getMeterParts } from "./libs";
import type { MeterPart } from "./types";

export interface MeterPartsProps extends HTMLAttributes<HTMLDivElement> {
  formatValue?: (value: number, total: number) => ReactNode;
  legend?: boolean;
  parts: MeterPart[];
}

export const MeterParts = ({
  className,
  formatValue,
  legend = true,
  parts,
  ...props
}: MeterPartsProps) => {
  const { i18n, t } = useLingui();
  const [hoveredPartKey, setHoveredPartKey] = useState<null | string>(null);
  const { displayedParts, total } = getMeterParts({ otherLabel: t`Other`, parts });
  const numberFormat = new Intl.NumberFormat(i18n.locale);

  return (
    <div {...props} className={cn("flex flex-col gap-2", className)} data-slot="meter-parts">
      <div className="flex h-3 w-full gap-0.5">
        {displayedParts.map((part, index) => (
          <div
            className={cn(
              "h-full transition-opacity duration-100",
              "first:rounded-l-md",
              "last:rounded-r-md",
              partsRampClassNames[index],
              hoveredPartKey !== null && hoveredPartKey !== part.key && "opacity-45",
            )}
            data-slot="meter-part"
            key={part.key}
            onPointerEnter={() => {
              setHoveredPartKey(part.key);
            }}
            onPointerLeave={() => {
              setHoveredPartKey(null);
            }}
            style={{ flexGrow: part.value }}
          />
        ))}
      </div>
      {legend && (
        <ul className="flex flex-col">
          {displayedParts.map((part, index) => (
            <li
              className={cn(
                "-mx-1 flex h-row-compact items-center gap-2 rounded-sm px-1 text-body-md transition-colors duration-100",
                hoveredPartKey === part.key && "bg-control-hover",
              )}
              key={part.key}
              onPointerEnter={() => {
                setHoveredPartKey(part.key);
              }}
              onPointerLeave={() => {
                setHoveredPartKey(null);
              }}
            >
              <span
                aria-hidden={true}
                className={cn("size-2 shrink-0", "rounded-[2px]", partsRampClassNames[index])}
              />
              <span className="min-w-0 flex-1 truncate">{part.label}</span>
              <span className="text-body-md text-muted tabular-nums">
                {formatValue ? formatValue(part.value, total) : numberFormat.format(part.value)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
