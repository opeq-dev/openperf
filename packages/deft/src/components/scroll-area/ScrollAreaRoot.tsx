import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area";
import { useEffect, useRef } from "react";

import { cn, mergeClassName } from "../../libs/tailwind";

export interface ScrollAreaRootProps extends BaseScrollArea.Root.Props {
  fade?: boolean;
  stickToBottom?: boolean;
}

export const ScrollAreaRoot = ({
  children,
  className,
  fade = true,
  stickToBottom = false,
  ...props
}: ScrollAreaRootProps) => {
  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const atBottomRef = useRef(true);

  useEffect(() => {
    const viewport = viewportRef.current;

    if (!stickToBottom || !viewport || !contentRef.current) {
      return undefined;
    }

    const observer = new ResizeObserver(() => {
      if (atBottomRef.current) {
        viewport.scrollTop = viewport.scrollHeight;
      }
    });

    observer.observe(contentRef.current);
    return () => observer.disconnect();
  }, [stickToBottom]);

  return (
    <BaseScrollArea.Root
      {...props}
      className={mergeClassName("relative flex min-h-0 flex-col", className)}
      data-slot="scroll-area"
    >
      <BaseScrollArea.Viewport
        className={cn(
          "min-h-0 flex-1 overscroll-contain outline-none",
          "max-h-[inherit]",
          "focus-visible:ring-2",
          "focus-visible:ring-accent",
          fade && [
            "[--fade:--spacing(6)]",
            "mask-[linear-gradient(to_bottom,transparent,#000_min(var(--fade),var(--scroll-area-overflow-y-start,0px)),#000_calc(100%-min(var(--fade),var(--scroll-area-overflow-y-end,0px))),transparent)]",
          ],
        )}
        data-slot="scroll-area-viewport"
        onScroll={(event) => {
          const { clientHeight, scrollHeight, scrollTop } = event.currentTarget;
          atBottomRef.current = scrollHeight - scrollTop - clientHeight < 2;
        }}
        ref={viewportRef}
      >
        <BaseScrollArea.Content ref={contentRef}>{children}</BaseScrollArea.Content>
      </BaseScrollArea.Viewport>
      <BaseScrollArea.Scrollbar
        className={cn(
          "absolute inset-y-0.5 right-0 flex w-1.5 justify-center rounded-full opacity-0 transition-opacity duration-150",
          "data-hovering:opacity-100",
          "data-scrolling:opacity-100",
        )}
        data-slot="scroll-area-scrollbar"
        orientation="vertical"
      >
        <BaseScrollArea.Thumb
          className={cn("w-1 rounded-full", "bg-(--fg-subtle)/50", "hover:bg-(--fg-subtle)")}
        />
      </BaseScrollArea.Scrollbar>
    </BaseScrollArea.Root>
  );
};
