import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";

import { cn } from "../../libs/tailwind";

export const ListLabel = ({ className, render, ...props }: useRender.ComponentProps<"label">) => {
  const defaultProps = {
    className: cn("w-fit font-medium wrap-anywhere text-default", className),
    "data-slot": "list-label",
  };

  return useRender({
    defaultTagName: props.htmlFor ? "label" : "div",
    props: mergeProps<"label">(defaultProps, props),
    render,
  });
};
