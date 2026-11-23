import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { useLingui } from "@lingui/react/macro";
import { IconX } from "@tabler/icons-react";
import { use } from "react";
import { type VariantProps } from "tailwind-variants";

import { PortalContainerContext } from "../../libs/overlay";
import { cn, mergeClassName, tv } from "../../libs/tailwind";
import { Button } from "../button";

export interface DialogContentProps
  extends BaseDialog.Popup.Props, VariantProps<typeof dialogContentStyles> {
  showClose?: boolean;
}

const dialogContentStyles = tv({
  base: [
    "fixed left-1/2 z-50 flex -translate-x-1/2 flex-col rounded-xl bg-overlay text-body-md text-default shadow-popover duration-150 ease-out-smooth outline-none",
    "top-[12vh]",
    "max-h-[76vh]",
    "w-[calc(100vw-32px)]",
    "transition-[scale,opacity]",
    "data-starting-style:scale-98",
    "data-starting-style:opacity-0",
    "data-ending-style:scale-98",
    "data-ending-style:opacity-0",
  ],
  variants: {
    size: {
      sm: "max-w-100",
      md: "max-w-120",
      lg: "max-w-160",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export const DialogContent = ({
  children,
  className,
  showClose = true,
  size,
  ...props
}: DialogContentProps) => {
  const { t } = useLingui();

  return (
    <BaseDialog.Portal container={use(PortalContainerContext)}>
      <BaseDialog.Backdrop
        className={cn(
          "fixed inset-0 z-50 bg-scrim transition-opacity duration-150",
          "data-starting-style:opacity-0",
          "data-ending-style:opacity-0",
        )}
      />
      <BaseDialog.Popup
        {...props}
        className={mergeClassName(dialogContentStyles({ size }), className)}
        data-slot="dialog-content"
      >
        {children}
        {showClose && (
          <BaseDialog.Close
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
          </BaseDialog.Close>
        )}
      </BaseDialog.Popup>
    </BaseDialog.Portal>
  );
};
