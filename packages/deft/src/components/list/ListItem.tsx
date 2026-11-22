import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";

import { cn } from "../../libs/tailwind";

export interface ListItemProps extends useRender.ComponentProps<"div"> {
  layout?: "inline" | "stacked" | "wrap";
}

export const ListItem = ({ className, layout = "inline", render, ...props }: ListItemProps) => {
  const defaultProps = {
    className: cn(
      "group/list-item relative flex min-h-12 min-w-0 gap-x-3 gap-y-2 rounded-md px-3 py-1.75 text-body-md",
      layout === "stacked" ? "flex-col" : "items-center",
      layout === "wrap" && "flex-wrap",
      "[&+&]:before:absolute",
      "[&+&]:before:inset-x-3",
      "[&+&]:before:top-0",
      "[&+&]:before:h-px",
      "[&+&]:before:bg-(--border-subtle)",
      "[[href],button]:transition-colors",
      "[[href],button]:outline-none",
      "[[href],button]:focus-visible:ring-2",
      "[[href],button]:focus-visible:ring-accent",
      "[[href],button]:focus-visible:ring-inset",
      "[&:is([href],button):not(:disabled)]:hover:bg-control-hover/60",
      "[button]:w-full",
      "[button]:text-left",
      "[&:is(button):not(:disabled)]:cursor-pointer",
      className,
    ),
    "data-layout": layout,
    "data-slot": "list-item",
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  });
};
