import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";

import { cn } from "../../libs/tailwind";

export interface BreadcrumbItemProps extends useRender.ComponentProps<"a"> {}

export const BreadcrumbItem = ({ className, render, ...props }: BreadcrumbItemProps) => {
  const defaultProps = {
    className: cn(
      "rounded-xs font-medium whitespace-nowrap text-muted transition-colors duration-150 outline-none",
      "hover:text-default",
      "focus-visible:ring-2",
      "focus-visible:ring-accent",
      className,
    ),
    "data-slot": "breadcrumb-item",
  };

  return (
    <li className="flex min-w-0">
      {useRender({ defaultTagName: "a", props: mergeProps<"a">(defaultProps, props), render })}
    </li>
  );
};
