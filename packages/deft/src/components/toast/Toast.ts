import { Toast as BaseToast } from "@base-ui/react/toast";

import { ToastProvider } from "./ToastProvider";

export const Toast = { ...BaseToast, Provider: ToastProvider } as const;
