import { Dialog as BaseDialog } from "@base-ui/react/dialog";

import { mergeClassName } from "../../libs/tailwind";

export const DialogDescription = ({ className, ...props }: BaseDialog.Description.Props) => (
  <BaseDialog.Description
    {...props}
    className={mergeClassName("text-body-md text-muted", className)}
  />
);
