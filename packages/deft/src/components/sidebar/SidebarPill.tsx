import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { IconSelector } from "@tabler/icons-react";

import { cn } from "../../libs/tailwind";

export interface SidebarPillProps extends useRender.ComponentProps<"button"> {}

export const SidebarPill = ({ children, className, render, ...props }: SidebarPillProps) => {
  const defaultProps = {
    children: (
      <>
        {children}
        <IconSelector className="size-3 text-subtle" />
      </>
    ),
    className: cn(
      "inline-flex h-control-sm min-w-0 cursor-pointer items-center gap-1.5 rounded-full bg-overlay pr-2 pl-1 text-body-md font-medium text-default shadow-raised outline-none",
      "hover:bg-control-hover",
      "focus-visible:ring-2",
      "focus-visible:ring-accent",
      className,
    ),
    "data-slot": "sidebar-pill",
    type: "button" as const,
  };

  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(defaultProps, props),
    render,
  });
};
