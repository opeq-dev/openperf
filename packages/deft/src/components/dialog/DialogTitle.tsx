import { Dialog as BaseDialog } from "@base-ui/react/dialog";

import { mergeClassName } from "../../libs/tailwind";

export const DialogTitle = ({ className, ...props }: BaseDialog.Title.Props) => (
  <BaseDialog.Title
    {...props}
    className={mergeClassName("text-heading-lg text-default", className)}
  />
);
