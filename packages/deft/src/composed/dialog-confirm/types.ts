import type { ReactNode } from "react";

import type { ButtonProps } from "../../components/button";

export interface DialogConfirmContent {
  cancelLabel?: ReactNode;
  confirmLabel?: ReactNode;
  confirmVariant?: ButtonProps["variant"];
  description?: ReactNode;
  expected?: string;
  title: ReactNode;
}

export interface DialogConfirmPayload extends DialogConfirmContent {
  onConfirm: () => void;
}
