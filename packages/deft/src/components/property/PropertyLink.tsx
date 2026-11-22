import type { ReactNode } from "react";

import { cn } from "../../libs/tailwind";
import { Button, type ButtonProps } from "../button";

export interface PropertyLinkProps extends Omit<ButtonProps, "variant"> {
  icon: ReactNode;
}

export const PropertyLink = ({ children, className, icon, ...props }: PropertyLinkProps) => (
  <Button.Root
    {...props}
    className={cn("max-w-full self-start", className)}
    data-slot="property-link"
    variant="ghost"
  >
    <span className={cn("-ml-1 flex shrink-0", "[&>svg]:size-4")}>{icon}</span>
    <span className="min-w-0 truncate">{children}</span>
  </Button.Root>
);
