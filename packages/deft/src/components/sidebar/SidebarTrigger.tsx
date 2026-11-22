import { useLingui } from "@lingui/react/macro";
import { IconLayoutSidebar } from "@tabler/icons-react";
import { use } from "react";

import { cn } from "../../libs/tailwind";
import { Button, type ButtonProps } from "../button";
import { SidebarContext } from "./SidebarContext";

export const SidebarTrigger = ({ className, onClick, ...props }: ButtonProps) => {
  const { t } = useLingui();
  const { setOpen } = use(SidebarContext);

  return (
    <Button.Root
      aria-label={t`Open navigation`}
      shape="square"
      variant="ghost"
      {...props}
      className={cn("md:hidden", className)}
      onClick={(event) => {
        const result = onClick?.(event);

        if (!event.defaultPrevented) {
          setOpen(true);
        }

        return result;
      }}
    >
      <IconLayoutSidebar />
    </Button.Root>
  );
};
