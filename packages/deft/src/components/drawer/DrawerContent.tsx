import { Drawer as BaseDrawer } from "@base-ui/react/drawer";
import { useLingui } from "@lingui/react/macro";
import { IconX } from "@tabler/icons-react";
import { use } from "react";
import { type VariantProps } from "tailwind-variants";

import { PortalContainerContext } from "../../libs/overlay";
import { cn, mergeClassName, tv } from "../../libs/tailwind";
import { Button } from "../button";

export interface DrawerContentProps
  extends BaseDrawer.Popup.Props, VariantProps<typeof drawerContentStyles> {
  showClose?: boolean;
}

const drawerContentStyles = tv({
  base: [
    "relative flex size-full flex-col bg-overlay text-body-md text-default shadow-popover duration-200 ease-out-smooth outline-none",
    "transform-[translateX(var(--drawer-swipe-movement-x))]",
    "transition-transform",
    "data-swiping:select-none",
    "data-starting-style:transform-[translateX(100%)]",
    "data-ending-style:transform-[translateX(100%)]",
  ],
  variants: {
    size: {
      md: "max-w-90",
      lg: "max-w-120",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export const DrawerContent = ({
  children,
  className,
  showClose = true,
  size,
  ...props
}: DrawerContentProps) => {
  const { t } = useLingui();

  return (
    <BaseDrawer.Portal container={use(PortalContainerContext)}>
      <BaseDrawer.Backdrop
        className={cn(
          "fixed inset-0 z-50 bg-scrim transition-opacity duration-200",
          "data-starting-style:opacity-0",
          "data-ending-style:opacity-0",
        )}
      />
      <BaseDrawer.Viewport className="fixed inset-0 z-50 flex justify-end">
        <BaseDrawer.Popup
          {...props}
          className={mergeClassName(drawerContentStyles({ size }), className)}
          data-slot="drawer-content"
        >
          <BaseDrawer.Content className="flex min-h-0 flex-1 flex-col">
            {children}
          </BaseDrawer.Content>
          {showClose && (
            <BaseDrawer.Close
              render={
                <Button.Root
                  aria-label={t`Close`}
                  className="absolute top-3 right-3"
                  shape="square"
                  size="sm"
                  variant="ghost"
                />
              }
            >
              <IconX />
            </BaseDrawer.Close>
          )}
        </BaseDrawer.Popup>
      </BaseDrawer.Viewport>
    </BaseDrawer.Portal>
  );
};
