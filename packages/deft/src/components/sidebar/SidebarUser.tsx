import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { IconSelector } from "@tabler/icons-react";
import type { ReactNode } from "react";

import { cn } from "../../libs/tailwind";

export interface SidebarUserProps extends useRender.ComponentProps<"button"> {
  avatar?: ReactNode;
}

export const SidebarUser = ({
  avatar,
  children,
  className,
  render,
  ...props
}: SidebarUserProps) => {
  const defaultProps = {
    children: (
      <>
        {avatar}
        <span className="min-w-0 flex-1 truncate text-left">{children}</span>
        <IconSelector className="size-3.5 shrink-0 text-subtle" />
      </>
    ),
    className: cn(
      "flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-md px-1.5 text-body-md font-medium text-default outline-none",
      "hover:bg-control-hover",
      "focus-visible:ring-2",
      "focus-visible:ring-accent",
      className,
    ),
    "data-slot": "sidebar-user",
    type: "button" as const,
  };

  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(defaultProps, props),
    render,
  });
};
