import { Toast as BaseToast } from "@base-ui/react/toast";
import { useLingui } from "@lingui/react/macro";
import { IconX } from "@tabler/icons-react";

import { cn } from "../../libs/tailwind";
import { Button, buttonStyles } from "../button";
import { ToastIcon } from "./ToastIcon";

export const ToastList = () => {
  const { t } = useLingui();
  const { toasts } = BaseToast.useToastManager();

  return toasts.map((toast) => (
    <BaseToast.Root
      className={cn(
        "absolute right-0 bottom-0 w-full origin-bottom rounded-lg bg-overlay text-body-md text-default shadow-popover duration-300 ease-out-smooth select-none",
        "[--gap:8px]",
        "[--peek:8px]",
        "[--scale:calc(max(0,1-(var(--toast-index)*0.05)))]",
        "[--shrink:calc(1-var(--scale))]",
        "[--height:var(--toast-frontmost-height,var(--toast-height))]",
        "[--offset-y:calc(var(--toast-offset-y)*-1+calc(var(--toast-index)*var(--gap)*-1)+var(--toast-swipe-movement-y))]",
        "z-[calc(1000-var(--toast-index))]",
        "h-(--height)",
        "transform-[translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-(var(--toast-index)*var(--peek))-(var(--shrink)*var(--height))))_scale(var(--scale))]",
        "transition-[transform,opacity,height]",
        "after:absolute",
        "after:top-full",
        "after:left-0",
        "after:h-[calc(var(--gap)+1px)]",
        "after:w-full",
        "data-expanded:h-(--toast-height)",
        "data-expanded:transform-[translateX(var(--toast-swipe-movement-x))_translateY(var(--offset-y))]",
        "data-limited:opacity-0",
        "data-starting-style:transform-[translateY(150%)]",
        "data-ending-style:opacity-0",
        "[&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:transform-[translateY(150%)]",
        "data-ending-style:data-[swipe-direction=down]:transform-[translateY(calc(var(--toast-swipe-movement-y)+150%))]",
        "data-ending-style:data-[swipe-direction=right]:transform-[translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]",
      )}
      data-slot="toast"
      key={toast.id}
      swipeDirection={["right", "down"]}
      toast={toast}
    >
      <BaseToast.Content
        className={cn(
          "flex items-start gap-2.5 overflow-hidden p-3 transition-opacity duration-200",
          "data-behind:opacity-0",
          "data-expanded:opacity-100",
        )}
      >
        <ToastIcon type={toast.type} />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <BaseToast.Title className="font-medium" />
          <BaseToast.Description className="text-body-md text-muted" />
        </div>
        {toast.actionProps && (
          <BaseToast.Action
            {...toast.actionProps}
            className={cn(buttonStyles({ size: "sm", variant: "ghost" }).base(), "-my-1")}
          />
        )}
        <BaseToast.Close
          render={
            <Button.Root
              aria-label={t`Close`}
              className="-my-1 -mr-1"
              shape="square"
              size="sm"
              variant="ghost"
            />
          }
        >
          <IconX />
        </BaseToast.Close>
      </BaseToast.Content>
    </BaseToast.Root>
  ));
};
