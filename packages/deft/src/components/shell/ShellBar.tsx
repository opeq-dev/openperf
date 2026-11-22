import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";
import { Sidebar } from "../sidebar";

export const ShellBar = ({
  className,
  ...props
}: Omit<HTMLAttributes<HTMLDivElement>, "children">) => (
  <div
    {...props}
    className={cn("flex items-center px-inset pt-3", "md:hidden", className)}
    data-slot="shell-bar"
  >
    <Sidebar.Trigger />
  </div>
);
