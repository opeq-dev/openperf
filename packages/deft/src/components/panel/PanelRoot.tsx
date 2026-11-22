import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";

import { cn } from "../../libs/tailwind";

export interface PanelProps extends useRender.ComponentProps<"div"> {}

export const Panel = ({ className, render, ...props }: PanelProps) => {
  const defaultProps = {
    className: cn(
      "flex flex-col gap-3 rounded-xl bg-inset p-3 text-body-md text-default",
      className,
    ),
    "data-slot": "panel",
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  });
};
