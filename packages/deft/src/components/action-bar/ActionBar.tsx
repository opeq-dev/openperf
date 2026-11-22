import { useLingui } from "@lingui/react/macro";
import { IconX } from "@tabler/icons-react";
import { type HTMLAttributes, type ReactNode, useEffect, useRef, useState } from "react";

import { useEscapeKey } from "../../hooks";
import { cn } from "../../libs/tailwind";
import { Button } from "../button";

export interface ActionBarProps extends HTMLAttributes<HTMLDivElement> {
  count: number;
  onClear: () => void;
}

export const ActionBar = ({ children, className, count, onClear, ...props }: ActionBarProps) => {
  const { t } = useLingui();
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState<{ children: ReactNode; count: number } | null>(null);
  const closing = count === 0;

  useEscapeKey({ enabled: !closing, onEscape: onClear });

  if (!closing && shown?.count !== count) {
    setShown({ count, children });
  }

  useEffect(() => {
    let active = true;
    const frame = requestAnimationFrame(() => {
      if (!closing) {
        return;
      }

      void Promise.allSettled(
        (ref.current?.getAnimations() ?? []).map((animation) => animation.finished),
      ).then(() => {
        if (active) {
          setShown(null);
        }
      });
    });

    return () => {
      active = false;
      cancelAnimationFrame(frame);
    };
  }, [closing]);

  if (!shown) {
    return null;
  }

  return (
    <div
      aria-label={t`Bulk actions`}
      role="toolbar"
      {...props}
      className={cn(
        "sticky bottom-5 z-30 mx-auto flex w-fit items-center gap-0.5 rounded-full bg-overlay py-1 pr-1 pl-3.5 text-body-md shadow-floating duration-200 ease-out-smooth",
        "transition-[translate,opacity]",
        "starting:translate-y-3",
        "starting:opacity-0",
        "data-ending-style:pointer-events-none",
        "data-ending-style:translate-y-3",
        "data-ending-style:opacity-0",
        className,
      )}
      data-ending-style={closing ? "" : undefined}
      data-slot="action-bar"
      inert={closing}
      ref={ref}
    >
      <span
        aria-live="polite"
        className="mr-2 font-medium whitespace-nowrap text-muted tabular-nums"
      >
        {t`${shown.count} selected`}
      </span>
      {closing ? shown.children : children}
      <Button.Root
        aria-label={t`Clear selection`}
        onClick={onClear}
        shape="square"
        size="sm"
        variant="ghost"
      >
        <IconX />
      </Button.Root>
    </div>
  );
};
