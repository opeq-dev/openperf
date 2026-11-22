import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type { Icon } from "@tabler/icons-react";
import { type ReactNode, use } from "react";
import { type VariantProps } from "tailwind-variants";

import { cn } from "../../libs/tailwind";
import { SidebarContext } from "./SidebarContext";
import { sidebarItemStyles } from "./sidebarItemStyles";

export interface SidebarItemProps
  extends
    useRender.ComponentProps<"a">,
    Pick<VariantProps<typeof sidebarItemStyles>, "level" | "parent"> {
  active?: boolean;
  icon?: Icon;
  trailing?: ReactNode;
}

export const SidebarItem = ({
  active,
  children,
  className,
  icon: Icon,
  level,
  parent,
  render,
  trailing,
  ...props
}: SidebarItemProps) => {
  const { setOpen } = use(SidebarContext);
  const defaultProps = {
    children: (
      <>
        {Icon && <Icon aria-hidden={true} />}
        <span className="min-w-0 flex-1 truncate">{children}</span>
        {trailing && (
          <span className="flex shrink-0 items-center text-body-md font-normal text-subtle tabular-nums">
            {trailing}
          </span>
        )}
      </>
    ),
    className: cn(
      sidebarItemStyles({ ariaCurrent: active === undefined, level, parent }),
      className,
    ),
    "data-active": active ? "" : undefined,
    "data-slot": "sidebar-item",
    onClick: () => setOpen(false),
  };

  return useRender({ defaultTagName: "a", props: mergeProps<"a">(defaultProps, props), render });
};
