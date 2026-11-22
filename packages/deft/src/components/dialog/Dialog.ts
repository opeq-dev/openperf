import { Dialog as BaseDialog } from "@base-ui/react/dialog";

import { DialogBody } from "./DialogBody";
import { DialogContent } from "./DialogContent";
import { DialogDescription } from "./DialogDescription";
import { DialogFooter } from "./DialogFooter";
import { DialogHeader } from "./DialogHeader";
import { DialogTitle } from "./DialogTitle";

export const Dialog = {
  ...BaseDialog,
  Body: DialogBody,
  Content: DialogContent,
  Description: DialogDescription,
  Footer: DialogFooter,
  Header: DialogHeader,
  Title: DialogTitle,
} as const;

export type DialogHandle<Payload = unknown> = BaseDialog.Handle<Payload>;
