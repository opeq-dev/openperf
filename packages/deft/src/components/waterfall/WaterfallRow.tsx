import { useLingui } from "@lingui/react/macro";
import { IconChevronRight } from "@tabler/icons-react";
import { type ReactNode, use, useEffect, useId } from "react";
import { type VariantProps } from "tailwind-variants";

import { cn } from "../../libs/tailwind";
import { handleWaterfallKeyDown } from "./libs";
import type { WaterfallMarker } from "./types";
import { useWaterfallRowRegistration } from "./useWaterfallRowRegistration";
import type { waterfallBarStyles } from "./waterfallBarStyles";
import { WaterfallContext } from "./WaterfallContext";
import { WaterfallTimeline } from "./WaterfallTimeline";

export interface WaterfallRowProps extends VariantProps<typeof waterfallBarStyles> {
  depth?: number;
  dimmed?: boolean;
  duration: number;
  expanded?: boolean;
  label?: ReactNode;
  leading?: ReactNode;
  markers?: WaterfallMarker[];
  name: ReactNode;
  onSelect?: () => void;
  onToggle?: () => void;
  selected?: boolean;
  start: number;
}

export const WaterfallRow = ({
  depth = 0,
  dimmed = false,
  duration,
  expanded,
  label,
  leading,
  markers,
  name,
  onSelect,
  onToggle,
  selected = false,
  start,
  tone,
}: WaterfallRowProps) => {
  const { t } = useLingui();
  const context = use(WaterfallContext);
  const id = useId();
  const rowRef = useWaterfallRowRegistration({ id, registerRow: context.registerRow });

  useEffect(() => {
    if (selected) {
      rowRef.current?.scrollIntoView({ block: "nearest" });
    }
  }, [rowRef, selected]);

  return (
    <div
      aria-expanded={expanded}
      aria-level={depth + 1}
      aria-selected={selected}
      className={cn(
        "relative -mx-3 grid cursor-pointer items-center rounded-sm px-3 outline-none",
        "grid-cols-[var(--waterfall-name)_1fr]",
        context.density === "tree" ? "h-row-compact" : "h-row-dense",
        selected ? "bg-selected" : "hover:bg-control-hover",
        "focus-visible:ring-2",
        "focus-visible:ring-accent",
        "focus-visible:ring-inset",
      )}
      data-slot="waterfall-row"
      data-waterfall-row=""
      onClick={() => {
        context.setActiveId(id);
        onSelect?.();
      }}
      onFocus={() => {
        context.setActiveId(id);
      }}
      onKeyDown={(event) => {
        handleWaterfallKeyDown(event, {
          expanded,
          onMove: (step) => context.moveFocus(id, step),
          onSelect,
          onToggle,
        });
      }}
      ref={rowRef}
      role="treeitem"
      tabIndex={context.activeId === id ? 0 : -1}
    >
      <div
        className={cn("flex min-w-0 items-center gap-1.5 pr-3", dimmed && "opacity-45")}
        style={{ paddingLeft: depth * (context.density === "tree" ? 14 : 16) }}
      >
        {expanded === undefined ? (
          context.density === "tree" && <span className="w-4.5 shrink-0" />
        ) : (
          <button
            aria-label={expanded ? t`Collapse span` : t`Expand span`}
            className={cn(
              "flex size-4.5 shrink-0 cursor-pointer items-center justify-center rounded-xs text-subtle",
              "hover:text-default",
            )}
            onClick={(event) => {
              event.stopPropagation();
              onToggle?.();
            }}
            tabIndex={-1}
            type="button"
          >
            <IconChevronRight
              className={cn("size-3.5 transition-transform duration-150", expanded && "rotate-90")}
            />
          </button>
        )}
        {leading}
        <span className={cn("truncate", tone === "failing" && "text-danger")}>{name}</span>
      </div>
      <WaterfallTimeline
        dimmed={dimmed}
        duration={duration}
        label={label}
        markers={markers}
        start={start}
        tone={tone}
      />
    </div>
  );
};
