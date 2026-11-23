import { Toast as BaseToast } from "@base-ui/react/toast";
import { use } from "react";

import { PortalContainerContext } from "../../libs/overlay";
import { cn } from "../../libs/tailwind";
import { ToastList } from "./ToastList";
import { toastManager } from "./toastManager";

export interface ToastProviderProps extends Omit<BaseToast.Provider.Props, "toastManager"> {}

export const ToastProvider = ({ children, ...props }: ToastProviderProps) => (
  <BaseToast.Provider limit={3} {...props} toastManager={toastManager}>
    {children}
    <BaseToast.Portal container={use(PortalContainerContext)}>
      <BaseToast.Viewport
        className={cn("fixed right-4 bottom-4 z-60", "w-[min(360px,calc(100vw-32px))]")}
      >
        <ToastList />
      </BaseToast.Viewport>
    </BaseToast.Portal>
  </BaseToast.Provider>
);
